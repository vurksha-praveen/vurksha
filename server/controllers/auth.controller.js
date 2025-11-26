const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

// Initialize Google OAuth2 client
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const { sendEmail } = require('../utils/email');
const { promisify } = require('util');

// Validate and sanitize expiresIn values
const sanitizeExpiresIn = (value, fallback) => {
  if (!value) return fallback;
  if (typeof value === 'number') return value;
  const trimmed = String(value).trim();
  // allow plain seconds number strings
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  // allow timespan strings like 7d, 12h, 30m, 45s
  if (/^\d+\s*(ms|s|m|h|d|w|y)$/i.test(trimmed)) return trimmed.replace(/\s+/g, '');
  return fallback;
};

// Sign JWT token
const signToken = (id) => {
  const accessExp = sanitizeExpiresIn(process.env.JWT_EXPIRES_IN, '7d');
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: accessExp,
  });
};

// Create and send token (no cookies; return JSON only to avoid large headers)
const createSendToken = (user, statusCode, req, res) => {
  const token = signToken(user._id);
  const refreshExp = sanitizeExpiresIn(process.env.JWT_REFRESH_EXPIRES_IN, '30d');
  const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret', {
    expiresIn: refreshExp,
  });

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = catchAsync(async (req, res, next) => {
  const { name, email, password, passwordConfirm, phone } = req.body;

  // 1) Check if user exists
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new AppError('User with this email already exists', 400));
  }

  // 2) Create new user
  const newUser = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    passwordConfirm,
    phone: phone?.trim()
  });

  // 3) Generate email verification token
  const verificationToken = newUser.createEmailVerificationToken();
  await newUser.save({ validateBeforeSave: false });

  // 4) Send verification email (in production)
  if (process.env.NODE_ENV === 'production') {
    const verificationUrl = `${req.protocol}://${req.get('host')}/api/v1/auth/verify-email/${verificationToken}`;
    
    try {
      await sendEmail({
        email: newUser.email,
        subject: 'Verify your email address',
        template: 'emailVerification',
        templateVars: {
          name: newUser.name,
          verificationUrl,
          supportEmail: 'support@vurksha.com'
        }
      });
    } catch (err) {
      console.error('Error sending verification email:', err);
      // Continue even if email sending fails
    }
  }

  // 5) Create and send token
  createSendToken(newUser, 201, req, res);
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // 1) Check if email and password exist
  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  // 2) Check if user exists && password is correct
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +loginAttempts +lockUntil');

  // 3) Check if account is locked
  if (user && user.isLocked) {
    const timeRemaining = Math.ceil((user.lockUntil - Date.now()) / 1000 / 60);
    return next(
      new AppError(
        `Account locked. Try again in ${timeRemaining} minutes.`, 
        401
      )
    );
  }

  // 4) Check if user exists and password is correct
  if (!user || !(await user.isPasswordMatch(password, user.password))) {
    // Increment login attempts if user exists
    if (user) {
      await user.incrementLoginAttempts();
      const attemptsRemaining = 5 - (user.loginAttempts + 1);
      
      if (attemptsRemaining > 0) {
        return next(
          new AppError(
            `Incorrect email or password. ${attemptsRemaining} attempts remaining.`,
            401
          )
        );
      } else {
        return next(
          new AppError(
            'Too many failed login attempts. Account locked for 30 minutes.',
            401
          )
        );
      }
    }
    
    return next(new AppError('Incorrect email or password', 401));
  }

  // 5) Check if user is active
  if (!user.isActive) {
    return next(
      new AppError(
        'Your account has been deactivated. Please contact support.',
        401
      )
    );
  }

  // 6) Reset login attempts on successful login
  await user.resetLoginAttempts();
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  // 7) Send token to client
  createSendToken(user, 200, req, res);
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = (req, res) => {
  // Clear both JWT and refreshToken cookies
  res.cookie('jwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  
  res.cookie('refreshToken', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    status: 'success',
    message: 'Successfully logged out'
  });
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    status: 'success',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        phone: user.phone,
        avatar: user.avatar
      }
    }
  });
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh-token
// @access  Public
exports.refreshToken = catchAsync(async (req, res, next) => {
  // 1) Get refresh token from cookie or body
  let refreshToken;
  if (req.cookies.refreshToken) {
    refreshToken = req.cookies.refreshToken;
  } else if (req.body.refreshToken) {
    refreshToken = req.body.refreshToken;
  }

  if (!refreshToken) {
    return next(new AppError('No refresh token provided', 401));
  }

  try {
    // 2) Verify refresh token
    const decoded = await promisify(jwt.verify)(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    // 3) Check if user still exists
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return next(
        new AppError('The user belonging to this token no longer exists', 401)
      );
    }

    // 4) Check if user changed password after the token was issued
    if (currentUser.changedPasswordAfter(decoded.iat)) {
      return next(
        new AppError('User recently changed password! Please log in again', 401)
      );
    }

    // 5) Generate new access token
    const accessToken = signToken(currentUser._id);

    // 6) Send new access token to client
    res.status(200).json({
      status: 'success',
      token: accessToken,
      user: {
        id: currentUser._id,
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role
      }
    });
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid token', 401));
    }
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Refresh token has expired', 401));
    }
    return next(err);
  }
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = catchAsync(async (req, res, next) => {
  // 1) Get user based on POSTed email
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(new AppError('There is no user with that email address.', 404));
  }

  // 2) Generate the random reset token
  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // 3) Send it to user's email
  const resetURL = `${req.protocol}://${req.get('host')}/api/v1/auth/reset-password/${resetToken}`;
  
  try {
    await sendEmail({
      email: user.email,
      subject: 'Your password reset token (valid for 10 min)',
      template: 'passwordReset',
      templateVars: {
        name: user.name,
        resetURL,
        supportEmail: 'support@vurksha.com'
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Token sent to email!'
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return next(
      new AppError('There was an error sending the email. Try again later!'),
      500
    );
  }
});

// @desc    Reset password
// @route   PATCH /api/auth/reset-password/:token
// @access  Public
exports.resetPassword = catchAsync(async (req, res, next) => {
  // 1) Get user based on the token
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  // 2) If token has not expired, and there is user, set the new password
  if (!user) {
    return next(new AppError('Token is invalid or has expired', 400));
  }

  // 3) Update changedPasswordAt property for the user (handled in User model pre-save middleware)
  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  // 4) Log the user in, send JWT
  createSendToken(user, 200, req, res);
});

// @desc    Update current user password
// @route   PATCH /api/auth/update-password
// @access  Private
exports.updatePassword = catchAsync(async (req, res, next) => {
  // 1) Get user from collection
  const user = await User.findById(req.user.id).select('+password');

  // 2) Check if POSTed current password is correct
  if (!(await user.isPasswordMatch(req.body.currentPassword, user.password))) {
    return next(new AppError('Your current password is wrong.', 401));
  }

  // 3) If so, update password
  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  await user.save();

  createSendToken(user, 200, req, res);
});

// @desc    Verify email
// @route   GET /api/auth/verify-email/:token
// @access  Public
exports.verifyEmail = catchAsync(async (req, res, next) => {
  // 1) Get user based on the token
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpire: { $gt: Date.now() }
  });

  // 2) If token has not expired, and there is user, verify the email
  if (!user) {
    return next(new AppError('Verification token is invalid or has expired', 400));
  }

  // 3) Update user document
  user.isVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save({ validateBeforeSave: false });

  // 4) Send success response
  res.status(200).json({
    status: 'success',
    message: 'Email verified successfully! You can now log in.'
  });
});

// @desc    Login with Google
// @route   POST /api/auth/google
// @access  Public
exports.googleLogin = catchAsync(async (req, res, next) => {
  // Accept both id_token (our frontend) and credential (default Google button response)
  const idToken = req.body?.id_token || req.body?.credential || req.body?.idToken;

  if (!idToken) {
    return next(new AppError('Google ID token is required', 400));
  }

  try {
    // Verify the Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name, picture, sub: googleId } = payload;

    if (!email) {
      return next(new AppError('Google account email not found', 400));
    }

    // Check if user exists
    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Create new user if doesn't exist
      user = await User.create({
        name: name || email.split('@')[0],
        email: email.toLowerCase(),
        googleId,
        avatar: picture,
        isVerified: true, // Google-verified emails are considered verified
        isActive: true,
      });
    } else {
      // Update existing user with Google ID if not already linked
      if (!user.googleId) {
        user.googleId = googleId;
        user.avatar = user.avatar || picture;
        user.isVerified = user.isVerified || true; // Mark as verified if not already
        await user.save({ validateBeforeSave: false });
      }

      // Check if account is active
      if (!user.isActive) {
        return next(
          new AppError(
            'Your account has been deactivated. Please contact support.',
            401
          )
        );
      }
    }

    // Update last login
    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });

    // Send token to client
    createSendToken(user, 200, req, res);
  } catch (error) {
    console.error('Google authentication error:', error);
    return next(new AppError('Google authentication failed', 401));
  }
});

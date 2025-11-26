const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send email
exports.sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `Vurksha <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      html: options.html || options.message
    };

    await transporter.sendMail(mailOptions);
    console.log('Email sent successfully');
  } catch (error) {
    console.error('Email send error:', error);
    throw new Error('Email could not be sent');
  }
};

// Email templates
exports.templates = {
  welcome: (name) => `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2d6a4f;">Welcome to Vurksha! 🌿</h2>
      <p>Hi ${name},</p>
      <p>Thank you for joining Vurksha - your trusted platform for fresh farm produce!</p>
      <p>Start exploring our wide range of organic vegetables, fruits, and dairy products directly from local farmers.</p>
      <a href="${process.env.CLIENT_URL}" style="display: inline-block; padding: 12px 24px; background-color: #2d6a4f; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px;">Start Shopping</a>
      <p style="margin-top: 20px; color: #666;">Best regards,<br>Team Vurksha</p>
    </div>
  `,

  verifyEmail: (name, token) => `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2d6a4f;">Verify Your Email</h2>
      <p>Hi ${name},</p>
      <p>Please verify your email address by clicking the button below:</p>
      <a href="${process.env.CLIENT_URL}/verify-email/${token}" style="display: inline-block; padding: 12px 24px; background-color: #2d6a4f; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px;">Verify Email</a>
      <p style="margin-top: 20px; color: #666;">If you didn't create an account, please ignore this email.</p>
    </div>
  `,

  resetPassword: (name, token) => `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2d6a4f;">Reset Your Password</h2>
      <p>Hi ${name},</p>
      <p>You requested to reset your password. Click the button below to proceed:</p>
      <a href="${process.env.CLIENT_URL}/reset-password/${token}" style="display: inline-block; padding: 12px 24px; background-color: #2d6a4f; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px;">Reset Password</a>
      <p style="margin-top: 20px; color: #666;">This link will expire in 1 hour.</p>
      <p style="color: #666;">If you didn't request this, please ignore this email.</p>
    </div>
  `,

  orderConfirmation: (name, orderNumber, total) => `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2d6a4f;">Order Confirmed! 🎉</h2>
      <p>Hi ${name},</p>
      <p>Your order has been confirmed successfully.</p>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Order Number:</strong> ${orderNumber}</p>
        <p><strong>Total Amount:</strong> ₹${total}</p>
      </div>
      <p>We'll notify you once your order is out for delivery.</p>
      <a href="${process.env.CLIENT_URL}/orders/${orderNumber}" style="display: inline-block; padding: 12px 24px; background-color: #2d6a4f; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px;">Track Order</a>
      <p style="margin-top: 20px; color: #666;">Thank you for shopping with Vurksha!</p>
    </div>
  `,

  orderDelivered: (name, orderNumber) => `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2d6a4f;">Order Delivered! ✅</h2>
      <p>Hi ${name},</p>
      <p>Your order #${orderNumber} has been delivered successfully.</p>
      <p>We hope you enjoy your fresh farm produce!</p>
      <a href="${process.env.CLIENT_URL}/orders/${orderNumber}/review" style="display: inline-block; padding: 12px 24px; background-color: #2d6a4f; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px;">Rate Your Experience</a>
      <p style="margin-top: 20px; color: #666;">Thank you for choosing Vurksha!</p>
    </div>
  `
};

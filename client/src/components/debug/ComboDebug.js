import React, { useEffect, useState } from 'react';
import useComboStore from '../../store/comboStore';
import api from '../../services/api';

const ComboDebug = () => {
  const { combos, loading, initCombos } = useComboStore();
  const [apiTest, setApiTest] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('ComboDebug: Initializing combos...');
    if (!combos || combos.length === 0) {
      initCombos();
    }
    
    // Direct API test
    api.get('/combos')
      .then(response => {
        console.log('Direct API test success:', response.data);
        setApiTest(response.data);
      })
      .catch(err => {
        console.error('Direct API test failed:', err);
        setError(err.message);
      });
  }, [initCombos, combos]);

  useEffect(() => {
    console.log('ComboDebug: Combos state changed:', { combos, loading });
  }, [combos, loading]);

  return (
    <div style={{ 
      position: 'fixed', 
      top: '10px', 
      right: '10px', 
      background: 'white', 
      border: '1px solid #ccc', 
      padding: '10px',
      zIndex: 9999,
      fontSize: '12px',
      maxWidth: '350px',
      maxHeight: '400px',
      overflow: 'auto'
    }}>
      <h4>Combo Debug</h4>
      <p><strong>Store Loading:</strong> {loading ? 'Yes' : 'No'}</p>
      <p><strong>Store Combos Count:</strong> {combos.length}</p>
      
      {error && (
        <div style={{ color: 'red', marginBottom: '10px' }}>
          <p><strong>API Error:</strong> {error}</p>
        </div>
      )}
      
      {apiTest && (
        <div style={{ marginBottom: '10px' }}>
          <p><strong>Direct API Test:</strong> ✅ Success</p>
          <p><strong>API Response Count:</strong> {apiTest.data?.length || 0}</p>
        </div>
      )}
      
      {combos.length > 0 && (
        <div>
          <p><strong>First Combo from Store:</strong></p>
          <pre style={{ fontSize: '10px', overflow: 'auto', maxHeight: '150px', background: '#f5f5f5', padding: '5px' }}>
            {JSON.stringify(combos[0], null, 2)}
          </pre>
        </div>
      )}
      
      {apiTest?.data?.length > 0 && (
        <div>
          <p><strong>First Combo from API:</strong></p>
          <pre style={{ fontSize: '10px', overflow: 'auto', maxHeight: '150px', background: '#f0f8ff', padding: '5px' }}>
            {JSON.stringify(apiTest.data[0], null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default ComboDebug;

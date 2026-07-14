import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; // <-- Change this line to import it directly

const calculateItemTotal = (quantity, price) => {
  return quantity * price;
};

const autoDetectCategory = (description) => {
  const lowerDesc = description.toLowerCase();
  if (lowerDesc.includes('cement') || lowerDesc.includes('steel')) {
    return 'materials'; 
  } else if (lowerDesc.includes('consulting')) {
    return 'services';  
  }
  return 'general';     
};

function App() {
  const taxRates = {
    'general': 0.18,
    'materials': 0.28,
    'services': 0.12
  };

  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientAddress, setClientAddress] = useState('');

  const [invoiceItems, setInvoiceItems] = useState([
    {
      id: 1,
      description: '',
      quantity: 1,
      price: 0.00,
      category: 'general',
      isAutoDetected: false
    }
  ]);

  const [subtotal, setSubtotal] = useState(0);
  const [totalGST, setTotalGST] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);

  useEffect(() => {
    const calculatedSubtotal = invoiceItems.reduce((acc, item) => {
      return acc + calculateItemTotal(item.quantity, item.price);
    }, 0);

    const calculatedGST = invoiceItems.reduce((acc, item) => {
      const itemRowTotal = calculateItemTotal(item.quantity, item.price);
      const rate = taxRates[item.category] || 0; 
      return acc + (itemRowTotal * rate);
    }, 0);

    const calculatedGrand = calculatedSubtotal + calculatedGST;

    setSubtotal(calculatedSubtotal);
    setTotalGST(calculatedGST);
    setGrandTotal(calculatedGrand);
  }, [invoiceItems]);

  // Task 59 & 60: Verified PDF export data conversions use standard two decimal places
  const generatePDF = () => {
    console.log("generatePDF function triggered successfully!");
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.text("INVOICE", 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Invoice Number: ${invoiceNumber || 'N/A'}`, 14, 30);
    doc.text(`Date: ${invoiceDate || 'N/A'}`, 14, 36);

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text("Client Details:", 14, 50);
    
    doc.setFontSize(10);
    doc.setTextColor(80);
    doc.text(`Name: ${clientName || 'N/A'}`, 14, 58);
    
    const splitAddress = doc.splitTextToSize(`Address: ${clientAddress || 'N/A'}`, 180);
    doc.text(splitAddress, 14, 64);

    const tableBody = invoiceItems.map(item => [
      item.description || 'No Description',
      item.category,
      item.quantity.toString(),
      `INR ${item.price.toFixed(2)}`,
      `INR ${calculateItemTotal(item.quantity, item.price).toFixed(2)}`
    ]);

   

    // --- Task 59 (Task 59): Generate Table with autotable ---
    // Change doc.autoTable to just autoTable and pass doc as the first argument
    autoTable(doc, {
      startY: 80, 
      head: [['Description', 'Category', 'Qty', 'Price', 'Total']], 
      body: tableBody, 
      theme: 'striped',
      headStyles: { fillColor: [59, 130, 246] } 
    });

    // --- Task 60 (Task 20): Add Total Rows Below the Table ---
    // This will still work perfectly to find where the table finished drawing
    const finalY = doc.lastAutoTable.finalY + 15;

    
    doc.setFontSize(11);
    doc.setTextColor(0);
    doc.text(`Subtotal: INR ${subtotal.toFixed(2)}`, 140, finalY);
    doc.text(`Total GST: INR ${totalGST.toFixed(2)}`, 140, finalY + 7);
    
    doc.setFontSize(13);
    doc.text(`Grand Total: INR ${grandTotal.toFixed(2)}`, 140, finalY + 16);

    const fileName = `invoice_${invoiceNumber || 'draft'}.pdf`;
    doc.save(fileName);
  };

  const handleAddItem = () => {
    const newItem = {
      id: Date.now(),
      description: '',
      quantity: 1,
      price: 0.00,
      category: 'general',
      isAutoDetected: false
    };
    setInvoiceItems([...invoiceItems, newItem]);
  };

  const handleRemoveItem = (idToRemove) => {
    const filteredItems = invoiceItems.filter(item => item.id !== idToRemove);
    setInvoiceItems(filteredItems);
  };

  const handleItemChange = (id, field, value) => {
    const updatedItems = invoiceItems.map((item) => {
      if (item.id === id) {
        let updatedItem = { ...item, [field]: value };

        if (field === 'quantity') updatedItem.quantity = parseInt(value, 10) || 0;
        if (field === 'price') updatedItem.price = parseFloat(value) || 0;

        if (field === 'description') {
          const detectedCategory = autoDetectCategory(value);
          updatedItem.category = detectedCategory;
          updatedItem.isAutoDetected = value.trim() !== ''; 
        }

        if (field === 'category') {
          updatedItem.isAutoDetected = false;
        }

        return updatedItem;
      }
      return item;
    });
    setInvoiceItems(updatedItems);
  };

  return (
    <div className="invoice-container" style={{ padding: '30px', fontFamily: 'sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
        <h1 style={{ color: '#1e293b', margin: 0 }}>Invoice Generator</h1>
        
        <button 
          onClick={generatePDF}
          style={{ padding: '10px 20px', background: '#10b981', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Export as PDF
        </button>
      </div>

      {/* Invoice Header Section */}
      <div className="invoice-header" style={{ display: 'flex', gap: '30px', margin: '20px 0' }}>
        <div className="input-group">
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Invoice Number: </label>
          <input 
            type="text" 
            placeholder="INV-0001"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            style={{ padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
          />
        </div>

        <div className="input-group">
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Date: </label>
          <input 
            type="date" 
            value={invoiceDate}
            onChange={(e) => setInvoiceDate(e.target.value)}
            style={{ padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
          />
        </div>
      </div>

      {/* Client Information Section */}
      <div className="client-info-section" style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
        <h3 style={{ marginTop: 0 }}>Client Details</h3>
        <div className="input-group" style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Client Name: </label>
          <input 
            type="text" 
            placeholder="Acme Corp"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            style={{ width: '100%', maxWidth: '400px', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
          />
        </div>
        <div className="input-group">
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Client Address: </label>
          <textarea 
            placeholder="123 Innovation Way"
            value={clientAddress}
            onChange={(e) => setClientAddress(e.target.value)}
            style={{ width: '100%', maxWidth: '400px', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', minHeight: '60px' }}
          />
        </div>
      </div>

      {/* Items Table Section */}
      <div className="items-section">
        <h3>Invoice Items</h3>
        <table className="items-table" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #cbd5e1', textAlign: 'left', background: '#f1f5f9' }}>
              <th style={{ padding: '10px' }}>Description</th>
              <th style={{ padding: '10px' }}>Category</th>
              <th style={{ padding: '10px' }}>Quantity</th>
              <th style={{ padding: '10px' }}>Price</th>
              <th style={{ padding: '10px' }}>Total</th>
              <th style={{ padding: '10px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {invoiceItems.map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px' }}>
                  <input 
                    type="text" 
                    placeholder="Type 'steel', 'cement'..."
                    value={item.description} 
                    onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                    style={{ width: '100%', padding: '6px' }}
                  />
                </td>
                <td style={{ padding: '10px' }}>
                  <select 
                    value={item.category} 
                    onChange={(e) => handleItemChange(item.id, 'category', e.target.value)}
                    style={{ padding: '6px', width: '100%' }}
                  >
                    {Object.keys(taxRates).map((catName) => (
                      <option key={catName} value={catName}>
                        {catName} ({(taxRates[catName] * 100)}%)
                      </option>
                    ))}
                  </select>
                  {item.isAutoDetected && (
                    <span style={{ fontSize: '11px', color: '#10b981', display: 'block', marginTop: '4px', fontbold: 'true' }}>
                      ✨ Auto-detected
                    </span>
                  )}
                </td>
                <td style={{ padding: '10px' }}>
                  <input 
                    type="number" 
                    min="1"
                    value={item.quantity} 
                    onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)}
                    style={{ width: '60px', padding: '6px' }}
                  />
                </td>
                <td style={{ padding: '10px' }}>
                  <input 
                    type="number" 
                    step="0.01"
                    value={item.price} 
                    onChange={(e) => handleItemChange(item.id, 'price', e.target.value)}
                    style={{ width: '90px', padding: '6px' }}
                  />
                </td>
                <td style={{ padding: '10px', fontWeight: 'bold' }}>
                  {/* Task 60 formatting constraint verification */}
                  ₹{calculateItemTotal(item.quantity, item.price).toFixed(2)}
                </td>
                <td style={{ padding: '10px' }}>
                  <button 
                    onClick={() => handleRemoveItem(item.id)}
                    style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button 
          onClick={handleAddItem}
          style={{ marginTop: '15px', padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          + Add New Item
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '30px' }}>
        <div className="totals-section" style={{ background: '#f8fafc', padding: '25px', borderRadius: '12px', border: '1px solid #cbd5e1', width: '300px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#475569' }}>
            <span>Subtotal: </span>
            <strong>₹{subtotal.toFixed(2)}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', color: '#475569' }}>
            <span>Total GST: </span>
            <strong>₹{totalGST.toFixed(2)}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem', borderTop: '2px solid #cbd5e1', paddingTop: '15px', color: '#0f172a' }}>
            <span>Grand Total: </span>
            <strong style={{ color: '#10b981' }}>₹{grandTotal.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      <hr style={{ margin: '40px 0', border: 0, borderTop: '2px dashed #cbd5e1' }} />

      {/* Styled Summary Container Area */}
      <div className="invoice-summary bg-slate-100 p-8 rounded-lg border border-dashed border-slate-400 mt-10">
        
        <h2 className="text-xl font-bold text-slate-700 mb-5 flex items-center gap-2">
          📋 Invoice Summary Overview
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6 bg-white p-5 rounded-md border border-slate-200 shadow-sm">
          <div>
            <p className="mb-2 text-slate-600"><strong className="text-slate-800">Invoice Number:</strong> {invoiceNumber || <span className="text-slate-400 italic">Empty</span>}</p>
            <p className="text-slate-600"><strong className="text-slate-800">Invoice Date:</strong> {invoiceDate || <span className="text-slate-400 italic">Empty</span>}</p>
          </div>
          <div>
            <p className="mb-2 text-slate-600"><strong className="text-slate-800">Client Name:</strong> {clientName || <span className="text-slate-400 italic">Empty</span>}</p>
            <p className="text-slate-600 whitespace-pre-wrap"><strong className="text-slate-800">Client Address:</strong> {clientAddress || <span className="text-slate-400 italic">Empty</span>}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 bg-slate-800 p-5 rounded-md text-white shadow-md">
          <div>
            <span className="text-xs text-slate-400 block tracking-wider uppercase font-medium">Subtotal</span>
            <strong className="text-lg font-semibold">₹{subtotal.toFixed(2)}</strong>
          </div>
          <div>
            <span className="text-xs text-slate-400 block tracking-wider uppercase font-medium">Total Accrued GST</span>
            <strong className="text-lg font-semibold">₹{totalGST.toFixed(2)}</strong>
          </div>
          <div className="sm:ml-auto sm:pl-8 sm:border-l border-slate-700">
            <span className="text-xs text-emerald-400 block tracking-wider uppercase font-medium">Grand Total Amount</span>
            <strong className="text-2xl font-bold text-emerald-400">₹{grandTotal.toFixed(2)}</strong>
          </div>
        </div>

      </div>

    </div>
  );
}

export default App;
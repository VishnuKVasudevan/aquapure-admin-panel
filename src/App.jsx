
import { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
} from 'firebase/firestore';

import { db } from './firebaseConfig';
import './App.css';

function App() {
  const [orders, setOrders] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [services, setServices] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'orders'), (snapshot) => {
      setOrders(snapshot.docs.map(item => ({
        id: item.id,
        ...item.data(),
      })));
    }, error => console.error('Orders error:', error));

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      setDealers(snapshot.docs
        .map(item => ({ id: item.id, ...item.data() }))
        .filter(user => user.role === 'DEALER'));
    }, error => console.error('Dealers error:', error));

    return () => unsubscribe();
  }, []);

  // Load service bookings
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'services'),
      (snapshot) => {
        setServices(snapshot.docs.map(item => ({
          id: item.id,
          ...item.data(),
        })));
      },
      error => console.error('Services error:', error)
    );

    return () => unsubscribe();
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: newStatus,
      });
      alert('Order status updated successfully!');
    } catch (error) {
      console.error(error);
      alert('Unable to update order status.');
    }
  };

  const updateDealerStatus = async (dealerId, newStatus) => {
    try {
      await updateDoc(doc(db, 'users', dealerId), {
        status: newStatus,
      });
      alert(`Dealer ${newStatus.toLowerCase()} successfully!`);
    } catch (error) {
      console.error(error);
      alert('Unable to update dealer status.');
    }
  };

  // Update service status
  const updateServiceStatus = async (serviceId, newStatus) => {
    try {
      await updateDoc(doc(db, 'services', serviceId), {
        status: newStatus,
      });
      alert('Service status updated successfully!');
    } catch (error) {
      console.error(error);
      alert('Unable to update service status.');
    }
  };

  const totalRevenue = orders.reduce(
    (total, order) => total + (Number(order.totalAmount) || 0),
    0
  );

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>💧 AquaPure</h2>
        <p className="side-label">MAIN MENU</p>
        <div className="active-menu">📊 Dashboard</div>
        <div className="menu-item">📦 Orders</div>
        <div className="menu-item">🛒 Products</div>
        <div className="menu-item">👥 Customers</div>
        <div className="menu-item">🏪 Dealer Management</div>
        <div className="menu-item">🔧 Services</div>
        <div className="menu-item">⚙️ Settings</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome to AquaPure Admin Panel</p>
          </div>
          <div className="admin-profile">👤 Admin</div>
        </header>

        <section className="stats">
          <div className="stat-card">
            <span>📦</span>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>
          <div className="stat-card">
            <span>💰</span>
            <p>Total Revenue</p>
            <h2>₹{totalRevenue.toLocaleString('en-IN')}</h2>
          </div>
          <div className="stat-card">
            <span>⏳</span>
            <p>Pending Orders</p>
            <h2>{orders.filter(order => order.status === 'Pending').length}</h2>
          </div>
          <div className="stat-card">
            <span>🔧</span>
            <p>Service Requests</p>
            <h2>{services.length}</h2>
          </div>
        </section>

        {/* Orders */}
        <section className="orders-section">
          <h2>Recent Orders</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Products</th>
                  <th>Order Date</th>
                  <th>Payment</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td>{order.customerName}</td>
                    <td>{order.phone}</td>
                    <td>{order.address}</td>
                    <td>
                      {order.items?.map((item, index) => (
                        <div key={index}>
                          <strong>{item.productName}</strong>
                          <br />
                          Quantity: {item.quantity}
                          <br />
                          Price: ₹{item.price}
                        </div>
                      ))}
                    </td>
                    <td>
                      {order.createdAt?.toDate
                        ? order.createdAt.toDate().toLocaleString()
                        : 'Not available'}
                    </td>
                    <td>{order.paymentMethod || 'Not available'}</td>
                    <td>₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</td>
                    <td><span className="status">{order.status}</span></td>
                    <td>
                      <select
                        value={order.status || 'Pending'}
                        onChange={e => updateOrderStatus(order.id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && <p className="empty">No orders available.</p>}
          </div>
        </section>

        {/* Dealer Management */}
        <section className="orders-section">
          <h2>🏪 Dealer Management</h2>
          <p>Total Registered Dealers: {dealers.length}</p>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Dealer Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {dealers.map(dealer => (
                  <tr key={dealer.id}>
                    <td>{dealer.name}</td>
                    <td>{dealer.email}</td>
                    <td><span className="status">{dealer.status || 'PENDING'}</span></td>
                    <td>
                      {dealer.status === 'PENDING' ? (
                        <>
                          <button
                            onClick={() => updateDealerStatus(dealer.id, 'APPROVED')}
                            style={{ background: '#16a34a', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', marginRight: '8px' }}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateDealerStatus(dealer.id, 'REJECTED')}
                            style={{ background: '#dc2626', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer' }}
                          >
                            Reject
                          </button>
                        </>
                      ) : <strong>{dealer.status}</strong>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {dealers.length === 0 && <p className="empty">No dealers registered yet.</p>}
          </div>
        </section>

        {/* Service Management */}
        <section className="orders-section">
          <h2>🔧 Service Management</h2>
          <p>Total Service Requests: {services.length}</p>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Service Type</th>
                  <th>Problem</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {services.map(service => (
                  <tr key={service.id}>
                    <td>{service.customerName}</td>
                    <td>{service.phone}</td>
                    <td>{service.address}</td>
                    <td>{service.serviceType}</td>
                    <td>{service.problem}</td>
                    <td>
                      {service.createdAt?.toDate
                        ? service.createdAt.toDate().toLocaleString()
                        : 'Not available'}
                    </td>
                    <td><span className="status">{service.status || 'Pending'}</span></td>
                    <td>
                      <select
                        value={service.status || 'Pending'}
                        onChange={e => updateServiceStatus(service.id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Accepted">Accepted</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {services.length === 0 && (
              <p className="empty">No service requests available.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;

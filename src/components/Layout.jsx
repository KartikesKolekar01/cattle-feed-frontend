/*import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
  return (
    <>
      <Navbar />
      <div className="container-fluid py-4">
        <Outlet />
      </div>
      <footer className="footer">
        <div className="container">
          <p className="mb-0">© 2024 Cattle Feed Management System. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
};

export default Layout;*/


import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
  return (
    <>
      <Navbar />
      <div className="main-content fade-in">
        <Outlet />
      </div>
      <footer className="footer">
        <div className="footer-content">
          <p className="copyright">
            © 2024 Cattle Feed Management System. All rights reserved.
          </p>
          <p>
            Made with <span className="heart">❤️</span> for Farmers
          </p>
        </div>
      </footer>
    </>
  );
};

export default Layout;
import React from 'react';
import Link from 'next/link';

const Footer = () => {
  return (
    <footer className="bg-gray-300 text-black py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 h-auto w-auto">
              {/* <Building2 className="w-8 h-8 text-blue-600" /> */}
              {/* <h1 className="text-2xl font-bold text-gray-900">RealEstate</h1> */}
              <Link href="/">
                <img src="/images/logo.png" alt="RealEstate Logo" className="px-4 py-4 mx-auto h-auto w-40" />
              </Link>
            </div>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/terms-and-services" className="text-gray-400 hover:text-gray-500">
                  Terms and Services
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="text-gray-400 hover:text-gray-500">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-4">Contact Us</h3>
            <p className="text-gray-400">
              Building no : 5, Kakkanad Pallikara road, Athani, Kakkanad, Ernakulam,Kerala, 682030
            </p>
            <p className="text-gray-400">
              Email: primecapitalrealtorsoperation@gmail.com
            </p>
            <p className="text-gray-400">
              Phone: +91 9544177533
            </p>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-700 pt-4 text-center text-gray-500">
          <p>&copy; {new Date().getFullYear()} Prime Capital Realtors. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

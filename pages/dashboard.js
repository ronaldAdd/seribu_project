import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { withRoleProtection } from '../lib/withRoleProtection';
import { Line, Bar } from 'react-chartjs-2';
import useUserStore from '../src/store/useUserStore';
import Link from 'next/link';

function Dashboard() {
  const userProfile = useUserStore((state) => state.user);
  const [user, setUser] = useState(null);
  const [totalProducts, setTotalProducts] = useState(null);
  const [totalCustomers, setTotalCustomers] = useState(null);
  const [totalPurchaseAmount, setTotalPurchaseAmount] = useState(0);
  const [totalSalesAmount, setTotalSalesAmount] = useState(0);
  const [totalPurchaseReturn, setTotalPurchaseReturn] = useState(0);
  const [totalSalesReturn, setTotalSalesReturn] = useState(0);
  const [salesData, setSalesData] = useState([]);
  const [purchasesData, setPurchasesData] = useState([]);
  const [cashInData, setCashInData] = useState([]);
  const [cashOutData, setCashOutData] = useState([]);
  const router = useRouter();

  

  
  return (
    <div>
      <Navbar />
      <div className="container-fluid">
        <div className="row">
          <div className="col-md-2 d-none d-md-block bg-light sidebar">
            <Sidebar />
          </div>
          <div className="col-md-10 ms-sm-auto col-lg-10 px-md-4">
            <h1 className="mt-4">Dashboard</h1>
            <p>Welcome to the dashboard, {userProfile?.email}! </p>

            {/* Main Summary Widgets */}
            <div className="row">
              <div className="col-md-3 mb-3">
                <div className="card text-white bg-primary">
                  <div className="card-body">
                    <h5 className="card-title text-center">Project</h5>
                    <p className="card-text fs-4">
                      <Link href="/project-1">
                        <button className="btn btn-outline-light w-100">View</button>
                      </Link>
                    </p>
                  </div>
                </div>
              </div>

            </div>


          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

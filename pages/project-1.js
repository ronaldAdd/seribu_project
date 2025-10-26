import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Project2 from '../components/project-4';
import { withRoleProtection } from '../lib/withRoleProtection';

 function Forms() {
  return (
    <div>
      <Navbar />
      <div className="container-fluid">
        <div className="row">
          <div className="col-md-2 d-none d-md-block bg-light sidebar">
            <Sidebar />
          </div>
          <div className="col-md-10 ms-sm-auto col-lg-10 px-md-4">
            <Project2/>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Forms;

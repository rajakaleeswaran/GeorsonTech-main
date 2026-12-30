import "../../styles/Home.css";

import GeorsonLogo from "../../assets/Home/GroupOfCompany/Georson.png";
import GMTSLogo from "../../assets/Home/GroupOfCompany/GMTS.png";

function GroupOfCompany() {
  return (
    <section className="group-section">
      <h2 className="group-title">GROUP OF COMPANIES</h2>

      <div className="group-container">

        {/* Card 1 */}
        <div className="group-card">
          <div className="group-logo">
            <img
              src={GMTSLogo}
              alt="George Multi Tech Systems"
            />
          </div>

          <p>
            Originating from George Associates (established in 1984), George
            Multitech Systems Pvt. Ltd. serves as our industrial services
            division—providing electrical, mechanical, control, and
            instrumentation services spanning design, installation, operation,
            and maintenance for power systems, process machinery, hydraulics,
            pneumatics, and HVAC &amp; ventilation.
          </p>
        </div>

        {/* Card 2 */}
        <div className="group-card">
          <div className="group-logo">
            <img
              src={GeorsonLogo}
              alt="Georson"
            />
          </div>

          <p>
            Established as the specialized technology and automation arm,
            Georson Tech Pvt. Ltd. delivers customized procurement, IIoT,
            robotics, PLC/SCADA, and Industry 4.0 solutions—enhancing
            traditional automation systems and executing turnkey projects that
            boost efficiency and digital readiness for modern industries.
          </p>
        </div>

      </div>
    </section>
  );
}

export default GroupOfCompany;
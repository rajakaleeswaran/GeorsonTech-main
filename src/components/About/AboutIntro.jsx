import aboutImg from "../../assets/About/about.jpg";

function AboutIntro() {
  return (
<section className="about-section">
      <div className="about-container about-grid">

    <div className="about-img" data-aos="zoom-in">
      <img src={aboutImg} alt="about" />
    </div>

    <div className="about-content" data-aos="fade-left">
      <h2 className="about-title">ABOUT US</h2>

          <p>
            Formerly known as George Associates, established in 1984 by Mr. J. C.
            George Chockiah, who is a pioneer in the field of industrial
            engineering, the company provided business services focused mainly on
            electrical, mechanical, and industrial automation installation and
            maintenance for over 30 years.
          </p>

          <p>
            After continuously partnering with various MNCs like Siemens, GE,
            ABB, and Schneider and executing projects worth more than 20 crore
            over the past 10 to 15 years, in 2017 it branched into two
            organizations: GEORGE MULTITECH SYSTEMS PVT LTD and GEORSON TECH PVT
            LTD.
          </p>

          <p>
            GEORGE MULTITECH SYSTEMS PVT LTD continues the industrial service
            business segment covering electrical, mechanical, and
            instrumentation services, whereas GEORSON TECH PVT LTD provides
            complex and customized procurement, IoT, and Industry 4.0 solutions
            by enhancing traditional automation systems.
          </p>

          <p>
            As the industry embraces Industry 4.0 and productivity boosts, our
            companies often jointly execute special projects such as making and
            delivering customized industrial robotic arms and movers for specific
            clients.
          </p>
        </div>

      </div>
    </section>
  );
}

export default AboutIntro;
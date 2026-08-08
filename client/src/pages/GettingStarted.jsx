import React from "react";
import { useNavigate } from "react-router-dom";
import { Users, CalendarDays, ThumbsUp, Globe, Bell, Lock } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, A11y } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Link } from "react-router-dom";

export default function GettingStarted() {

  const navigate = useNavigate(); 

  return (
    <>
      <section className="hero">
        <div className="arrow-down">↓</div>

        <div className="hero-content">
          <h1 className="hero-title">Plan your dream getaway together</h1>
          <p className="hero-subtitle">
            ItinerEasy transforms group travel planning from chaotic to
            coordinated. Collaborate, vote, and finalize your perfect vacation
            in one place.
          </p>
          <div className="hero-buttons">
            <button
              className="primary-btn"
              onClick={() => navigate("/vacation-picker")} // ✅ this actually changes the route
            >
              Find Your Destination
            </button>

            <button
              className="secondary-btn"              
              onClick={() => navigate("/trips")} // ✅ this actually changes the route
            >
              View My Trips
            </button>
          </div>
        </div>
      </section>

      <section className="getting-started-section">
        {/* HOW ITINEREASY WORKS SECTION */}
        <section className="features-section">
          <div className="section-header">
            <h2>
              How <span className="highlight-orange">Itiner</span>
              <span className="highlight-blue">Easy</span> Works
            </h2>
            <p>
              Our powerful features make group travel planning simple,
              collaborative, and enjoyable.
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="icon-circle">
                <Users size={32} strokeWidth={2} />
              </div>
              <h3>Group Collaboration</h3>
              <p>
                Invite friends and family to contribute ideas, vote on options,
                and finalize plans together.
              </p>
            </div>
            <div className="feature-card">
              <div className="icon-circle">
                <CalendarDays size={32} strokeWidth={2} />
              </div>
              <h3>Simplified Planning</h3>
              <p>
                Organize accommodations, activities, and transportation in one
                shared itinerary.
              </p>
            </div>
            <div className="feature-card">
              <div className="icon-circle">
                <ThumbsUp size={32} strokeWidth={2} />
              </div>
              <h3>Democratic Decisions</h3>
              <p>
                Use our voting system to easily reach consensus on destinations,
                activities, and more.
              </p>
            </div>
            <div className="feature-card">
              <div className="icon-circle">
                <Bell size={32} strokeWidth={2} />
              </div>
              <h3>Real-Time Updates</h3>
              <p>
                Get instant notifications when plans change or new suggestions
                are added.
              </p>
            </div>
            <div className="feature-card">
              <div className="icon-circle">
                <Globe size={32} strokeWidth={2} />
              </div>
              <h3>Destination Insights</h3>
              <p>
                Access curated information about popular destinations, including
                local tips and attractions.
              </p>
            </div>
            <div className="feature-card">
              <div className="icon-circle">
                <Lock size={32} strokeWidth={2} />
              </div>
              <h3>Secure Sharing</h3>
              <p>
                Share your plans with only those you invite, keeping your travel
                details private and secure.
              </p>
            </div>
          </div>
          <section className="popular-destinations">
            <div className="popular-header">
              <h2>Popular Destinations</h2>
              <a
                href="#"
                className="view-all-link"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              >
                View all destinations →
              </a>
            </div>
            <p className="popular-subtext">
              Discover trending locations loved by our traveler community.
            </p>

            <div className="destination-grid">
              <div className="destination-card">
                <img src="/images/bali.jpg" alt="Bali, Indonesia" />
                <div className="destination-info">
                  <h3>Bali, Indonesia</h3>
                  <p>
                    Experience tropical paradise with stunning beaches, vibrant
                    culture and lush landscapes.
                  </p>
                  <a
                    href="#"
                    onClick={() =>
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }
                  >
                    Explore destination →
                  </a>
                </div>
              </div>

              <div className="destination-card">
                <img src="/images/rome.avif" alt="Rome, Italy" />
                <div className="destination-info">
                  <h3>Rome, Italy</h3>
                  <p>
                    Discover ancient history, incredible architecture, and
                    world-class cuisine in the Eternal City.
                  </p>
                  <a href="#">Explore destination →</a>
                </div>
              </div>

              <div className="destination-card">
                <img src="/images/tokoyo.avif" alt="Tokyo, Japan" />
                <div className="destination-info">
                  <h3>Tokyo, Japan</h3>
                  <p>
                    Explore the perfect blend of traditional culture and
                    cutting-edge technology in this vibrant metropolis.
                  </p>
                  <a href="#">Explore destination →</a>
                </div>
              </div>

              <div className="destination-card">
                <img src="/images/cancun.jpg" alt="Cancun, Mexico" />
                <div className="destination-info">
                  <h3>Cancun, Mexico</h3>
                  <p>
                    Relax on pristine beaches with crystal-clear waters perfect
                    for snorkeling and water adventures.
                  </p>
                  <a href="#">Explore destination →</a>
                </div>
              </div>
            </div>
          </section>
        </section>
        <section className="testimonials-section">
          <section className="testimonial-and-footer">
            <div className="section-header">
              <h2>What Our Travelers Say</h2>
              <p>
                Hear from travelers who have simplified their group trip
                planning with ItinerEasy.
              </p>
            </div>

            <Swiper
              modules={[Navigation, Pagination, A11y]}
              spaceBetween={30}
              slidesPerView={1}
              navigation
              pagination={{ clickable: true }}
              loop={true}
            >
              <SwiperSlide>
                <div className="testimonial-card">
                  <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
                  <p className="testimonial-quote">
                    <em>
                      "Planning a trip with my college buds was a breeze with
                      ItinerEasy. With all of us spread across the world, we
                      were able to coordinate everyone's preferences and create
                      an itinerary that made everyone happy."
                    </em>
                  </p>
                  <div className="testimonial-author">
                    <img
                      src="/images/jmo.png"
                      alt="Jack Morris"
                      className="testimonial-avatar"
                    />
                    <div>
                      <strong>Jack Morris</strong>
                      <br />
                      <span>Eau Claire, WI</span>
                    </div>
                  </div>
                </div>
              </SwiperSlide>

              <SwiperSlide>
                <div className="testimonial-card">
                  <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
                  <p className="testimonial-quote">
                    <em>
                      "This trip was the highlight of my life and I owe it to
                      ItinerEasy for actually making it happen."
                    </em>
                  </p>
                  <div className="testimonial-author">
                    <img
                      src="/images/emma.png"
                      alt="Emma Morris"
                      className="testimonial-avatar"
                    />
                    <div>
                      <strong>Emma Morris</strong>
                      <br />
                      <span>Haymarket, VA</span>
                    </div>
                  </div>
                </div>
              </SwiperSlide>

              <SwiperSlide>
                <div className="testimonial-card">
                  <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
                  <p className="testimonial-quote">
                    <em>
                      "ItinerEasy kept our group organized even when plans kept
                      changing. Highly recommend for friend trips!
                      #stannyhotties"
                    </em>
                  </p>
                  <div className="testimonial-author">
                    <img
                      src="/images/jas.png"
                      alt="Jasmine Aikey"
                      className="testimonial-avatar"
                    />
                    <div>
                      <strong>Jasmine Aikey</strong>
                      <br />
                      <span>Palo Alto, CA</span>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
              <SwiperSlide>
                <div className="testimonial-card">
                  <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
                  <p className="testimonial-quote">
                    <em>
                      "I literally haven't had an easier planning of a trip
                      ever! 11/10 recommend this website! "
                    </em>
                  </p>
                  <div className="testimonial-author">
                    <img
                      src="/images/louis.png"
                      alt="Louis Weisdorf"
                      className="testimonial-avatar"
                    />
                    <div>
                      <strong>Louis Weisdorf</strong>
                      <br />
                      <span>Copenhagen, Denmark</span>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
              <SwiperSlide>
                <div className="testimonial-card">
                  <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
                  <p className="testimonial-quote">
                    <em>"ItinerEasy IS SO AWESOME!!!!"</em>
                  </p>
                  <div className="testimonial-author">
                    <img
                      src="/images/jo.png"
                      alt="Joelle Jung"
                      className="testimonial-avatar"
                    />
                    <div>
                      <strong>Joelle Jung</strong>
                      <br />
                      <span>San Jose, Ca</span>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            </Swiper>
          </section>

          <section className="footer-section">
            <footer className="footer">
              <div className="footer-content">
                <div className="footer-left">
                  <img
                    src="/images/logo.png"
                    alt="ItinerEasy Logo"
                    className="footer-logo"
                  />
                  <p>
                    Making group travel planning simple, collaborative, and
                    enjoyable.
                  </p>
                  <div className="social-icons">
                    {/* You can add small icons for Facebook, Twitter, etc. here if you want */}
                  </div>
                </div>

                <div className="footer-links">
                  <div>
                    <h4>Company</h4>
                    <p>About Us</p>
                    <p>Careers</p>
                    <p>Blog</p>
                    <p>Press</p>
                  </div>
                  <div>
                    <h4>Support</h4>
                    <p>Help Center</p>
                    <p>Contact Us</p>
                    <p>Safety Center</p>
                    <p>Community Guidelines</p>
                  </div>
                  <div>
                    <h4>Legal</h4>
                    <p>Terms of Service</p>
                    <p>Privacy Policy</p>
                    <p>Cookie Policy</p>
                    <p>Licenses</p>
                  </div>
                </div>
              </div>

              <div className="footer-bottom">
                <p>© 2025 ItinerEasy. All rights reserved.</p>
              </div>
            </footer>
          </section>
        </section>
      </section>
    </>
  );
}

import React, { useEffect, useState } from "react";
import "./App.css";

const initialFoods = [
  { id: 1, name: "Veg Burger", category: "Snacks", price: 60, emoji: "🍔" },
  { id: 2, name: "Chicken Biryani", category: "Meals", price: 120, emoji: "🍛" },
  { id: 3, name: "Masala Dosa", category: "Breakfast", price: 50, emoji: "🥞" },
  { id: 4, name: "Cold Coffee", category: "Drinks", price: 45, emoji: "🥤" },
  { id: 5, name: "French Fries", category: "Snacks", price: 70, emoji: "🍟" },
  { id: 6, name: "Paneer Roll", category: "Meals", price: 90, emoji: "🌯" },
  { id: 7, name: "Fresh Juice", category: "Drinks", price: 40, emoji: "🧃" },
  { id: 8, name: "Chocolate Cake", category: "Desserts", price: 80, emoji: "🍰" },
];

const initialSeats = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  status: [3, 7, 11, 16].includes(i + 1) ? "occupied" : "available",
}));

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [cart, setCart] = useState(() => readStorage("ce-cart", []));
  const [orders, setOrders] = useState(() => readStorage("ce-orders", []));
  const [seats, setSeats] = useState(() => readStorage("ce-seats", initialSeats));
  const [mySeat, setMySeat] = useState(() => readStorage("ce-my-seat", null));
  const [feedbacks, setFeedbacks] = useState(() => readStorage("ce-feedback", []));
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(5);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem("ce-cart", JSON.stringify(cart));
    localStorage.setItem("ce-orders", JSON.stringify(orders));
    localStorage.setItem("ce-seats", JSON.stringify(seats));
    localStorage.setItem("ce-my-seat", JSON.stringify(mySeat));
    localStorage.setItem("ce-feedback", JSON.stringify(feedbacks));
  }, [cart, orders, seats, mySeat, feedbacks]);

  function notify(message) {
    setNotice(message);
    setTimeout(() => setNotice(""), 2500);
  }

  function addToCart(food) {
    setCart((current) => {
      const existing = current.find((item) => item.id === food.id);
      if (existing) {
        return current.map((item) =>
          item.id === food.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...current, { ...food, quantity: 1 }];
    });
    notify(`${food.name} added to cart`);
  }

  function changeQuantity(id, amount) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  function placeOrder() {
    if (!cart.length) {
      notify("Your cart is empty!");
      return;
    }

    const newOrder = {
      id: Date.now(),
      items: cart,
      total,
      date: new Date().toLocaleString(),
      status: "Order placed",
    };

    setOrders((current) => [newOrder, ...current]);
    setCart([]);
    notify("Your order has been placed!");
  }

  function reserveSeat(seatId) {
    if (mySeat) {
      notify("Please release your current seat first.");
      return;
    }

    const seat = seats.find((item) => item.id === seatId);
    if (!seat || seat.status !== "available") return;

    setSeats((current) =>
      current.map((item) =>
        item.id === seatId ? { ...item, status: "reserved" } : item
      )
    );
    setMySeat(seatId);
    notify(`Seat ${seatId} reserved successfully!`);
  }

  function releaseSeat() {
    if (!mySeat) return;

    setSeats((current) =>
      current.map((item) =>
        item.id === mySeat ? { ...item, status: "available" } : item
      )
    );
    setMySeat(null);
    notify("Your seat has been released.");
  }

  function submitFeedback(e) {
    e.preventDefault();
    if (!feedback.trim()) {
      notify("Please enter your feedback.");
      return;
    }

    setFeedbacks((current) => [
      {
        id: Date.now(),
        message: feedback,
        rating,
        date: new Date().toLocaleDateString(),
      },
      ...current,
    ]);
    setFeedback("");
    setRating(5);
    notify("Thank you for your feedback!");
  }

  const filteredFoods = initialFoods.filter((food) => {
    const matchesCategory = category === "All" || food.category === category;
    const matchesSearch = food.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const availableSeats = seats.filter((s) => s.status === "available").length;
  const occupiedSeats = seats.filter((s) => s.status === "occupied").length;
  const reservedSeats = seats.filter((s) => s.status === "reserved").length;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navItems = [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "canteen", icon: "🍽️", label: "Smart Canteen" },
    { id: "library", icon: "📚", label: "Smart Library" },
    { id: "feedback", icon: "💬", label: "Feedback" },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>CampusEase</h2>
            <span>STUDENT EXPERIENCE</span>
          </div>
        </div>

        <p className="nav-heading">MENU</p>
        <nav>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              onClick={() => setPage(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
              {item.id === "canteen" && cartCount > 0 && (
                <span className="cart-badge">{cartCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <span>✨</span>
            <h3>Make campus life easier</h3>
            <p>Your campus, simplified.</p>
          </div>
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>Student</strong>
              <small>Campus member</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">CampusEase / </span>
            <strong>{navItems.find((n) => n.id === page)?.label}</strong>
          </div>
          <div className="topbar-right">
            <span className="status-dot"></span>
            Campus demo
          </div>
        </header>

        {notice && <div className="toast">✓ {notice}</div>}

        {page === "dashboard" && (
          <section className="page">
            <div className="welcome-banner">
              <div>
                <span className="eyebrow">YOUR CAMPUS COMPANION</span>
                <h1>Welcome to CampusEase 👋</h1>
                <p>
                  A smarter, simpler and more comfortable campus experience
                  starts here.
                </p>
                <button className="primary-btn" onClick={() => setPage("canteen")}>
                  Explore campus →
                </button>
              </div>
              <div className="welcome-art">🎓</div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Your campus at a glance</h2>
                <p>Quick overview of campus services</p>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon purple">🍽️</div>
                <span>Cart items</span>
                <h2>{cartCount}</h2>
                <small>Smart Canteen</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">💺</div>
                <span>Available seats</span>
                <h2>{availableSeats}</h2>
                <small>Smart Library</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon orange">📦</div>
                <span>Your orders</span>
                <h2>{orders.length}</h2>
                <small>Canteen orders</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon pink">💬</div>
                <span>Feedback sent</span>
                <h2>{feedbacks.length}</h2>
                <small>Your contributions</small>
              </div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Explore services</h2>
                <p>Everything you need in one place</p>
              </div>
            </div>

            <div className="service-grid">
              <div className="service-card canteen-service">
                <span className="service-emoji">🍔</span>
                <h3>Smart Canteen</h3>
                <p>Browse food, add items to your cart and place demo orders.</p>
                <button className="text-btn" onClick={() => setPage("canteen")}>
                  Explore canteen →
                </button>
              </div>
              <div className="service-card library-service">
                <span className="service-emoji">📖</span>
                <h3>Smart Library</h3>
                <p>Check seat availability and reserve a study space.</p>
                <button className="text-btn" onClick={() => setPage("library")}>
                  Explore library →
                </button>
              </div>
            </div>

            <div className="info-panel">
              <div>
                <h3>💡 The idea behind CampusEase</h3>
                <p>
                  CampusEase is a design-thinking prototype that explores
                  ways to improve everyday university canteen and library
                  experiences.
                </p>
              </div>
            </div>
          </section>
        )}

        {page === "canteen" && (
          <section className="page">
            <div className="page-heading">
              <span className="eyebrow">SMART CANTEEN</span>
              <h1>Good food, less waiting. 🍽️</h1>
              <p>Explore the menu and place a sample order.</p>
            </div>

            <div className="canteen-layout">
              <div className="menu-area">
                <div className="search-bar">
                  <span>🔍</span>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search food..."
                  />
                </div>

                <div className="category-list">
                  {["All", "Breakfast", "Meals", "Snacks", "Drinks", "Desserts"].map(
                    (item) => (
                      <button
                        key={item}
                        className={category === item ? "category active" : "category"}
                        onClick={() => setCategory(item)}
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>

                <div className="food-grid">
                  {filteredFoods.map((food) => (
                    <div className="food-card" key={food.id}>
                      <div className="food-image">{food.emoji}</div>
                      <div className="food-details">
                        <span className="food-category">{food.category}</span>
                        <h3>{food.name}</h3>
                        <div className="food-bottom">
                          <strong>₹{food.price}</strong>
                          <button onClick={() => addToCart(food)}>+ Add</button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filteredFoods.length === 0 && (
                    <p>No food items found. Try another search.</p>
                  )}
                </div>
              </div>

              <div className="cart-panel">
                <h2>🛒 Your cart</h2>
                <p className="muted">{cartCount} items added</p>

                {cart.length === 0 ? (
                  <div className="empty-state">
                    <span>🛍️</span>
                    <p>Your cart is empty</p>
                    <small>Add something delicious!</small>
                  </div>
                ) : (
                  <div className="cart-items">
                    {cart.map((item) => (
                      <div className="cart-item" key={item.id}>
                        <span className="cart-emoji">{item.emoji}</span>
                        <div className="cart-item-info">
                          <strong>{item.name}</strong>
                          <small>₹{item.price} each</small>
                          <div className="quantity-control">
                            <button onClick={() => changeQuantity(item.id, -1)}>
                              −
                            </button>
                            <span>{item.quantity}</span>
                            <button onClick={() => changeQuantity(item.id, 1)}>
                              +
                            </button>
                          </div>
                        </div>
                        <strong>₹{item.price * item.quantity}</strong>
                      </div>
                    ))}
                  </div>
                )}

                <div className="cart-total">
                  <span>Total</span>
                  <strong>₹{total}</strong>
                </div>
                <button
                  className="primary-btn full-btn"
                  onClick={placeOrder}
                  disabled={cart.length === 0}
                >
                  Place demo order
                </button>
                <small className="demo-note">
                  Demo only. No real payment is collected.
                </small>
              </div>
            </div>

            <div className="orders-panel">
              <h2>📦 Recent orders</h2>
              {orders.length === 0 ? (
                <p className="muted">Your placed orders will appear here.</p>
              ) : (
                orders.map((order) => (
                  <div className="order-row" key={order.id}>
                    <div>
                      <strong>Order #{String(order.id).slice(-5)}</strong>
                      <small>{order.date}</small>
                    </div>
                    <span>{order.items.length} item types</span>
                    <strong>₹{order.total}</strong>
                    <span className="order-status">{order.status}</span>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {page === "library" && (
          <section className="page">
            <div className="page-heading">
              <span className="eyebrow">SMART LIBRARY</span>
              <h1>Find your space to focus. 📚</h1>
              <p>View the demo seating layout and reserve an available seat.</p>
            </div>

            <div className="seat-summary">
              <div className="seat-stat">
                <span className="seat-dot available"></span>
                <div><strong>{availableSeats}</strong><small>Available</small></div>
              </div>
              <div className="seat-stat">
                <span className="seat-dot occupied"></span>
                <div><strong>{occupiedSeats}</strong><small>Occupied</small></div>
              </div>
              <div className="seat-stat">
                <span className="seat-dot reserved"></span>
                <div><strong>{reservedSeats}</strong><small>Reserved</small></div>
              </div>
            </div>

            <div className="library-layout">
              <div className="seat-panel">
                <div className="section-heading">
                  <div>
                    <h2>Library seating map</h2>
                    <p>Select an available seat to reserve it.</p>
                  </div>
                  <span className="demo-label">DEMO LAYOUT</span>
                </div>

                <div className="seat-grid">
                  {seats.map((seat) => (
                    <button
                      key={seat.id}
                      disabled={seat.status !== "available" || mySeat !== null}
                      className={`seat ${seat.status} ${
                        mySeat === seat.id ? "my-seat" : ""
                      }`}
                      onClick={() => reserveSeat(seat.id)}
                      title={`Seat ${seat.id}: ${seat.status}`}
                    >
                      {seat.id}
                    </button>
                  ))}
                </div>

                <div className="seat-legend">
                  <span><i className="seat-dot available"></i> Available</span>
                  <span><i className="seat-dot occupied"></i> Occupied</span>
                  <span><i className="seat-dot reserved"></i> Reserved</span>
                </div>
              </div>

              <div className="reservation-panel">
                <span className="reservation-icon">💺</span>
                <h2>Your reservation</h2>
                {mySeat ? (
                  <>
                    <p>You have reserved</p>
                    <div className="reserved-number">Seat {mySeat}</div>
                    <span className="reservation-tag">Reserved by you</span>
                    <button className="secondary-btn full-btn" onClick={releaseSeat}>
                      Release seat
                    </button>
                  </>
                ) : (
                  <>
                    <p>You haven't reserved a seat yet.</p>
                    <div className="empty-seat">Select a green seat</div>
                    <small>Only available seats can be selected.</small>
                  </>
                )}
              </div>
            </div>

            <div className="info-panel">
              <h3>ℹ️ About this prototype</h3>
              <p>
                This seating map uses sample data stored in your browser.
                It does not represent real-time university library occupancy.
              </p>
            </div>
          </section>
        )}

        {page === "feedback" && (
          <section className="page">
            <div className="page-heading">
              <span className="eyebrow">YOUR VOICE MATTERS</span>
              <h1>Help us make campus better. 💬</h1>
              <p>Share your thoughts about the canteen and library experience.</p>
            </div>

            <div className="feedback-layout">
              <form className="feedback-form" onSubmit={submitFeedback}>
                <h2>Share your feedback</h2>
                <label>How would you rate your campus experience?</label>
                <div className="rating-buttons">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      type="button"
                      key={value}
                      className={rating === value ? "rating active" : "rating"}
                      onClick={() => setRating(value)}
                    >
                      {value} ★
                    </button>
                  ))}
                </div>

                <label htmlFor="feedback">Your suggestions</label>
                <textarea
                  id="feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Tell us what could be improved..."
                  rows="6"
                />

                <button type="submit" className="primary-btn full-btn">
                  Submit feedback →
                </button>
              </form>

              <div className="feedback-side">
                <span>💡</span>
                <h2>Every idea counts.</h2>
                <p>
                  Student feedback helps identify everyday challenges and
                  inspires better campus solutions.
                </p>
                <div className="feedback-count">
                  <strong>{feedbacks.length}</strong>
                  <small>Feedback entries submitted</small>
                </div>
              </div>
            </div>

            <div className="orders-panel">
              <h2>Previous feedback</h2>
              {feedbacks.length === 0 ? (
                <p className="muted">Your feedback will appear here.</p>
              ) : (
                feedbacks.map((item) => (
                  <div className="feedback-entry" key={item.id}>
                    <div>
                      <strong>{item.rating}/5 ★</strong>
                      <small>{item.date}</small>
                    </div>
                    <p>{item.message}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        <footer className="footer">
          <span>CampusEase © 2026</span>
          <span>Designed for a better campus experience ✦</span>
        </footer>
      </main>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, collection, onSnapshot, addDoc, updateDoc, query, where, getDocs } from 'firebase/firestore';

// A simple SVG icon for Instagram
const InstagramIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="lucide lucide-instagram"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

// Product data
const products = [
  {
    id: 'classic',
    name: 'Classic Creamy Ballz',
    price: 15,
    description: 'The original, rich, and delicious. A timeless classic.',
    image: 'https://placehold.co/400x300/F2D2BD/5F5F5F?text=Classic+Ballz',
  },
  {
    id: 'strawberry',
    name: 'Strawberry Bliss',
    price: 18,
    description: 'A delightful blend of sweet strawberries and creamy goodness.',
    image: 'https://placehold.co/400x300/FFC9C9/5F5F5F?text=Strawberry+Bliss',
  },
  {
    id: 'chocolate',
    name: 'Chocolate Dream',
    price: 20,
    description: 'For the true chocolate lovers. Rich, dark, and decadent.',
    image: 'https://placehold.co/400x300/A37A74/5F5F5F?text=Chocolate+Dream',
  },
  {
    id: 'mint',
    name: 'Mint Surprise',
    price: 16,
    description: 'Cool and refreshing with a hint of minty flavor.',
    image: 'https://placehold.co/400x300/B8E4C9/5F5F5F?text=Mint+Surprise',
  },
];

// --- UI Components moved outside the App component ---

const RegisterPage = ({ registerForm, setRegisterForm, handleRegister, setPage }) => (
  <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] p-4">
    <div className="w-full max-w-sm bg-white p-8 rounded-2xl shadow-lg text-center">
      <h2 className="text-3xl font-bold mb-6 text-amber-600">Register as a New Customer</h2>
      <form onSubmit={handleRegister} className="space-y-4">
        <input
          type="text"
          placeholder="Your Name"
          value={registerForm.name}
          onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-md"
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={registerForm.email}
          onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-md"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={registerForm.password}
          onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-md"
          required
        />
        <button type="submit" className="w-full px-8 py-3 bg-blue-500 text-white font-semibold rounded-full shadow-md hover:bg-blue-600 transition-colors">
          Register
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Already have an account? <button onClick={() => setPage('login')} className="text-blue-500 hover:underline">Log in</button>
      </p>
    </div>
  </div>
);

const LoginPage = ({ loginForm, setLoginForm, handleLogin, setPage, setUser }) => (
  <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] p-4">
    <div className="w-full max-w-sm bg-white p-8 rounded-2xl shadow-lg text-center">
      <h2 className="text-3xl font-bold mb-6 text-amber-600">Login</h2>
      <form onSubmit={handleLogin} className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          value={loginForm.email}
          onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-md"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={loginForm.password}
          onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-md"
          required
        />
        <button type="submit" className="w-full px-8 py-3 bg-blue-500 text-white font-semibold rounded-full shadow-md hover:bg-blue-600 transition-colors">
          Login
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Don't have an account? <button onClick={() => setPage('register')} className="text-blue-500 hover:underline">Register</button>
      </p>
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-300"></span>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-2 text-gray-500">or</span>
        </div>
      </div>
      <button
        onClick={() => { setUser('owner'); setPage('dashboard'); }}
        className="w-full px-8 py-3 bg-amber-500 text-white font-semibold rounded-full shadow-md hover:bg-amber-600 transition-colors"
      >
        Login as Owner
      </button>
    </div>
  </div>
);

// About Us Page
const AboutPage = () => (
  <div className="max-w-4xl mx-auto p-8 bg-white rounded-2xl shadow-lg mt-8">
    <img
      src="https://placehold.co/1200x400/E5A566/ffffff?text=Our+Team+at+Work"
      alt="The Creamy Ballz Team"
      className="w-full h-auto object-cover rounded-xl mb-8"
    />
    <h2 className="text-4xl font-extrabold text-center mb-6 text-neutral-900">
      Our Story
    </h2>
    <div className="prose lg:prose-lg mx-auto text-gray-700">
      <p>
        Welcome to Creamy Ballz! Our journey began with a simple idea: to create
        the most delightful, bite-sized treats imaginable. We started in a small
        kitchen, experimenting with flavors and textures until we perfected
        our signature recipe. Our passion for quality ingredients and
        uncompromising taste has been the heart of our business ever since.
      </p>
      <p>
        We believe that every treat should be a moment of pure joy. That's why
        we use only the freshest, high-quality ingredients to craft each
        Creamy Ballz. From the classic creamy original to our bold and exciting
        flavors, we pour our heart into every batch.
      </p>
      <p>
        Thank you for joining us on this delicious adventure. We're committed
        to bringing a little bit of happiness to your day, one Creamy Ballz at a time.
      </p>
    </div>
  </div>
);

// Shop Page
const ShopPage = ({ products, addToCart }) => (
  <div className="p-8">
    <section id="products" className="mb-12">
      <h2 className="text-4xl font-extrabold text-center mb-8 text-neutral-900">
        Our Delicious Products
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-2xl shadow-lg overflow-hidden transition-transform transform hover:scale-105"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-48 object-cover"
            />
            <div className="p-6 text-center">
              <h3 className="text-xl font-bold text-neutral-800 mb-2">{product.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{product.description}</p>
              <p className="text-lg font-bold text-neutral-900 mb-4">${product.price}</p>
              <button
                onClick={() => addToCart(product)}
                className="px-6 py-2 bg-amber-500 text-white font-semibold rounded-full shadow-md hover:bg-amber-600 transition-colors"
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>

    <section id="bulk-order" className="max-w-3xl mx-auto p-8 bg-white rounded-2xl shadow-lg">
      <h2 className="text-3xl font-bold text-center mb-6 text-amber-600">
        Place a Bulk Order
      </h2>
      <p className="text-center text-gray-600 mb-8">
        Please fill out the form below to place a large order. We will get in touch with you shortly!
      </p>
      
      <form onSubmit={(e) => { e.preventDefault(); /* Bulk order logic here */ }} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 transition"
          />
        </div>
        <div>
          <label htmlFor="contactNumber" className="block text-sm font-medium text-gray-700">
            Contact Number
          </label>
          <input
            type="tel"
            id="contactNumber"
            name="contactNumber"
            required
            className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 transition"
          />
        </div>
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700">
            Delivery Address
          </label>
          <textarea
            id="address"
            name="address"
            rows="3"
            required
            className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 transition"
          ></textarea>
        </div>
        <div>
          <label htmlFor="deliveryLocation" className="block text-sm font-medium text-gray-700">
            City / Delivery Location
          </label>
          <input
            type="text"
            id="deliveryLocation"
            name="deliveryLocation"
            required
            className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 transition"
          />
        </div>
        <div>
          <label htmlFor="orderDetails" class="block text-sm font-medium text-gray-700">
            Order Details (e.g., "100x Classic Creamy Ballz")
          </label>
          <textarea
            id="orderDetails"
            name="orderDetails"
            rows="4"
            required
            className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 transition"
          ></textarea>
        </div>
        
        <div className="text-center">
          <button
            type="submit"
            className="w-full md:w-auto px-8 py-3 bg-amber-500 text-white font-semibold rounded-full shadow-md hover:bg-amber-600 transition-colors duration-200"
          >
            Submit Bulk Order
          </button>
        </div>
      </form>
    </section>
  </div>
);
  
// Cart Page
const CartPage = ({ cart, removeFromCart, placeOrder }) => {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartItemsText = cart.map(item => `${item.quantity}x ${item.name}`).join(', ');

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white rounded-2xl shadow-lg mt-8">
      <h2 className="text-3xl font-bold text-center mb-6 text-amber-600">Your Cart</h2>
      <div className="space-y-4">
        {cart.length === 0 ? (
          <p className="text-center text-gray-500">Your cart is empty.</p>
        ) : (
          cart.map(item => (
            <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <h3 className="text-lg font-semibold">{item.name}</h3>
                <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
              </div>
              <div className="flex items-center space-x-4">
                <p className="font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-700 transition">
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {cart.length > 0 && (
        <div className="mt-8 text-right">
          <h3 className="text-xl font-bold mb-4">Total: ${total.toFixed(2)}</h3>
          <button
            onClick={() => {
              const orderDetails = {
                items: cartItemsText,
                totalPrice: total.toFixed(2),
              };
              placeOrder(orderDetails, false);
            }}
            className="px-8 py-3 bg-green-500 text-white font-semibold rounded-full shadow-md hover:bg-green-600 transition-colors"
          >
            Checkout
          </button>
        </div>
      )}
    </div>
  );
};
  
// Owner Dashboard Page
const OwnerDashboard = ({ firestoreOrders, filterText, setFilterText, handleCompleteOrder, handleUndoComplete }) => (
  <div className="max-w-4xl mx-auto p-8 bg-white rounded-2xl shadow-lg mt-8">
    <h2 className="text-3xl font-bold text-center mb-6 text-amber-600">
      Owner Dashboard
    </h2>
    <div className="mb-6">
      <label htmlFor="order-filter" className="sr-only">Filter Orders</label>
      <input
        id="order-filter"
        type="text"
        placeholder="Filter orders by customer or items..."
        value={filterText}
        onChange={(e) => setFilterText(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:border-amber-500 focus:ring-amber-500 transition"
      />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <h3 className="text-2xl font-bold mb-4 text-neutral-800">Orders Received</h3>
        <ul className="space-y-4">
          {firestoreOrders.received.length > 0 ? (
            firestoreOrders.received.map((order) => (
              <li key={order.id} className="p-4 bg-amber-50 rounded-lg shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                  <p className="font-semibold">Order #{order.id}</p>
                  <p className="text-sm text-gray-700">Customer: {order.customerName || order.name}</p>
                  <p className="text-sm text-gray-700">Items: {order.items || order.orderDetails}</p>
                  <p className="text-sm text-gray-700">Date: {order.date}</p>
                </div>
                <button
                  onClick={() => handleCompleteOrder(order.id)}
                  className="mt-2 md:mt-0 px-4 py-2 bg-amber-500 text-white text-sm rounded-full shadow-md hover:bg-amber-600 transition-colors"
                >
                  Mark as Completed
                </button>
              </li>
            ))
          ) : (
            <p className="text-center text-gray-500">No pending orders found.</p>
          )}
        </ul>
      </div>
      <div>
        <h3 className="text-2xl font-bold mb-4 text-neutral-800">Orders Completed</h3>
        <ul className="space-y-4">
          {firestoreOrders.completed.length > 0 ? (
            firestoreOrders.completed.map((order) => (
              <li key={order.id} className="p-4 bg-green-50 rounded-lg shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                  <p className="font-semibold">Order #{order.id}</p>
                  <p className="text-sm text-gray-700">Customer: {order.customerName || order.name}</p>
                  <p className="text-sm text-gray-700">Items: {order.items || order.orderDetails}</p>
                  <p className="text-sm text-gray-700">Date: {order.date}</p>
                </div>
                <button
                  onClick={() => handleUndoComplete(order.id)}
                  className="mt-2 md:mt-0 px-4 py-2 bg-gray-300 text-gray-800 text-sm rounded-full shadow-md hover:bg-gray-400 transition-colors"
                >
                  Undo
                </button>
              </li>
            ))
          ) : (
            <p className="text-center text-gray-500">No completed orders found.</p>
          )}
        </ul>
      </div>
    </div>
  </div>
);

const FeedbackPage = ({ feedbacks, feedbackText, setFeedbackText, submitFeedback, currentCustomer }) => (
  <div className="max-w-3xl mx-auto p-8 bg-white rounded-2xl shadow-lg mt-8">
    <h2 className="text-3xl font-bold text-center mb-6 text-amber-600">Customer Feedback</h2>
    
    <form onSubmit={submitFeedback} className="space-y-4 mb-8">
      <label htmlFor="feedback" className="block text-lg font-medium text-gray-700">
        Hello {currentCustomer?.name || 'Customer'}! Share your experience with us!
      </label>
      <textarea
        id="feedback"
        name="feedback"
        rows="4"
        value={feedbackText}
        onChange={(e) => setFeedbackText(e.target.value)}
        required
        placeholder="Tell us what you think..."
        className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 transition"
      ></textarea>
      <div className="text-right">
        <button
          type="submit"
          className="px-6 py-2 bg-blue-500 text-white font-semibold rounded-full shadow-md hover:bg-blue-600 transition-colors"
        >
          Submit Feedback
        </button>
      </div>
    </form>

    <h3 className="text-2xl font-bold mb-4 text-neutral-800">What People Are Saying:</h3>
    <div className="space-y-4">
      {feedbacks.length > 0 ? (
        feedbacks.map((fb, index) => (
          <div key={index} className="p-4 bg-gray-50 rounded-lg shadow-sm">
            <p className="text-gray-800 mb-2">{fb.text}</p>
            <div className="text-sm text-gray-500">
              <span className="font-semibold">{fb.customerName}</span> on {fb.timestamp?.toDate().toLocaleDateString()}
            </div>
          </div>
        ))
      ) : (
        <p className="text-center text-gray-500">No feedback yet. Be the first to share your thoughts!</p>
      )}
    </div>
  </div>
);

// App component with all logic and pages
export default function App() {
  // State for page navigation
  const [page, setPage] = useState('shop');
  
  // State for user role and auth status
  const [user, setUser] = useState(null); // 'customer', 'owner'
  const [authReady, setAuthReady] = useState(false);
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [currentCustomer, setCurrentCustomer] = useState(null);

  // State for the shopping cart
  const [cart, setCart] = useState([]);

  // State for orders fetched from Firestore
  const [firestoreOrders, setFirestoreOrders] = useState({ received: [], completed: [] });
  const [filterText, setFilterText] = useState('');

  // State for feedback
  const [feedbacks, setFeedbacks] = useState([]);
  const [feedbackText, setFeedbackText] = useState('');

  // State for registration/login forms
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '' });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  // Firestore Initialization & Auth
  useEffect(() => {
    // --- START: Hardcoded values for local development ---
    const appId = 'creamy-ballz-app'; // A simple hardcoded app ID
    const firebaseConfig = {
      // Replace with your actual Firebase config keys from your project
      // For now, this placeholder will prevent the app from crashing locally
      apiKey: "your-api-key",
      authDomain: "your-project-id.firebaseapp.com",
      projectId: "your-project-id",
      storageBucket: "your-project-id.appspot.com",
      messagingSenderId: "your-messaging-sender-id",
      appId: "your-app-id"
    };
    const initialAuthToken = null; // We can't use this locally, so we'll set it to null
    // --- END: Hardcoded values for local development ---

    try {
      const firebaseApp = initializeApp(firebaseConfig);
      const firestore = getFirestore(firebaseApp);
      const firebaseAuth = getAuth(firebaseApp);
      setDb(firestore);
      setAuth(firebaseAuth);

      const signIn = async () => {
        try {
          if (initialAuthToken) {
            await signInWithCustomToken(firebaseAuth, initialAuthToken);
          } else {
            await signInAnonymously(firebaseAuth);
          }
        } catch (error) {
          console.error('Firebase authentication failed:', error);
        } finally {
          setAuthReady(true);
        }
      };
      signIn();
    } catch (error) {
      console.error('Failed to initialize Firebase:', error);
      setAuthReady(true); // Continue with the app even if Firebase fails
    }

    const unsubscribe = auth && onAuthStateChanged(auth, (authUser) => {
      if (authUser) {
        console.log('User is logged in:', authUser.uid);
      } else {
        console.log('User is logged out.');
      }
    });

    return () => unsubscribe && unsubscribe();
  }, [auth]); // Added 'auth' as a dependency

  // Firestore Order Listener (for Owner Dashboard)
  useEffect(() => {
    if (!authReady || !db || user !== 'owner') return;

    const collectionPath = `/artifacts/creamy-ballz-app/public/data/orders`;
    const q = collection(db, collectionPath);

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const receivedOrders = [];
      const completedOrders = [];
      querySnapshot.forEach((doc) => {
        const orderData = { ...doc.data(), id: doc.id };
        if (orderData.status === 'Pending') {
          receivedOrders.push(orderData);
        } else {
          completedOrders.push(orderData);
        }
      });
      receivedOrders.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      completedOrders.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      setFirestoreOrders({
        received: receivedOrders,
        completed: completedOrders,
      });
    }, (error) => {
      console.error("Error fetching orders:", error);
    });

    return () => unsubscribe();
  }, [authReady, db, user]);

  // Firestore Feedback Listener (for Customer)
  useEffect(() => {
    if (!authReady || !db || user !== 'customer') return;
  
    const collectionPath = `/artifacts/creamy-ballz-app/public/data/feedback`;
    const q = collection(db, collectionPath);
  
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetchedFeedbacks = [];
      querySnapshot.forEach((doc) => {
        fetchedFeedbacks.push({ ...doc.data(), id: doc.id });
      });
      fetchedFeedbacks.sort((a, b) => b.timestamp.toDate() - a.timestamp.toDate());
      setFeedbacks(fetchedFeedbacks);
    }, (error) => {
      console.error("Error fetching feedback:", error);
    });
  
    return () => unsubscribe();
  }, [authReady, db, user]);

  // Handle user registration
  const handleRegister = async (e) => {
    e.preventDefault();
    if (!db || !registerForm.email || !registerForm.password || !registerForm.name) return;

    // Check if user already exists
    const usersRef = collection(db, `/artifacts/creamy-ballz-app/public/data/users`);
    const q = query(usersRef, where("email", "==", registerForm.email));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      alert('A user with this email already exists.');
      return;
    }

    try {
      // Add new user to the users collection
      const newUser = {
        name: registerForm.name,
        email: registerForm.email,
        password: registerForm.password, // NOTE: In a real app, passwords should be hashed and salted.
      };
      await addDoc(usersRef, newUser);
      
      // Log in the user immediately after registration
      setCurrentCustomer(newUser);
      setUser('customer');
      setPage('shop');
      alert('Registration successful! You are now logged in.');
    } catch (error) {
      console.error('Error registering user:', error);
      alert('There was an error registering. Please try again.');
    }
  };

  // Handle user login
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!db || !loginForm.email || !loginForm.password) return;

    try {
      const usersRef = collection(db, `/artifacts/creamy-ballz-app/public/data/users`);
      const q = query(usersRef, where("email", "==", loginForm.email), where("password", "==", loginForm.password));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        setCurrentCustomer(userData);
        setUser('customer');
        setPage('shop');
        alert('Login successful!');
      } else {
        alert('Invalid email or password.');
      }
    } catch (error) {
      console.error('Error logging in:', error);
      alert('There was an error logging in. Please try again.');
    }
  };

  // Add item to cart
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  // Remove item from cart
  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter(item => item.id !== productId));
  };

  // Place a new order in Firestore
  const placeOrder = async (orderDetails, isBulk = false) => {
    if (!db || !auth.currentUser) {
      alert('Authentication error. Please try again.');
      return;
    }
    const collectionPath = `/artifacts/creamy-ballz-app/public/data/orders`;
    const newOrder = {
      ...orderDetails,
      customerName: currentCustomer?.name || 'Customer',
      status: 'Pending',
      timestamp: new Date(),
      date: new Date().toISOString().split('T')[0],
      type: isBulk ? 'Bulk' : 'Cart',
    };

    try {
      await addDoc(collection(db, collectionPath), newOrder);
      console.log('Order placed successfully!');
      setCart([]);
      setPage('shop');
    } catch (error) {
      console.error('Error placing order:', error);
      alert('There was an error placing your order. Please try again.');
    }
  };

  // Update order status in Firestore
  const updateOrderStatus = async (orderId, newStatus) => {
    if (!db) {
      alert('Database not available.');
      return;
    }
    const orderDocRef = doc(db, `/artifacts/creamy-ballz-app/public/data/orders`, orderId);
    try {
      await updateDoc(orderDocRef, {
        status: newStatus,
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Error updating order status.');
    }
  };

  // Handle marking an order as completed
  const handleCompleteOrder = (orderId) => {
    updateOrderStatus(orderId, 'Completed');
  };

  // Handle undoing a completed order
  const handleUndoComplete = (orderId) => {
    updateOrderStatus(orderId, 'Pending');
  };

  // Handle submitting new feedback
  const submitFeedback = async (e) => {
    e.preventDefault();
    if (!db || !feedbackText.trim()) return;

    const newFeedback = {
      text: feedbackText,
      customerName: currentCustomer?.name || "Anonymous Customer",
      timestamp: new Date(),
    };

    try {
      await addDoc(collection(db, `/artifacts/creamy-ballz-app/public/data/feedback`), newFeedback);
      setFeedbackText('');
      console.log('Feedback submitted!');
    } catch (error) {
      console.error("Error submitting feedback:", error);
    }
  };

  // Filter orders based on the search input
  const filteredReceivedOrders = firestoreOrders.received.filter(order =>
    order.customerName?.toLowerCase().includes(filterText.toLowerCase()) ||
    order.items?.toLowerCase().includes(filterText.toLowerCase()) ||
    order.orderDetails?.toLowerCase().includes(filterText.toLowerCase())
  );

  const filteredCompletedOrders = firestoreOrders.completed.filter(order =>
    order.customerName?.toLowerCase().includes(filterText.toLowerCase()) ||
    order.items?.toLowerCase().includes(filterText.toLowerCase()) ||
    order.orderDetails?.toLowerCase().includes(filterText.toLowerCase())
  );

  const renderContent = () => {
    switch (page) {
      case 'shop':
        return <ShopPage products={products} addToCart={addToCart} />;
      case 'cart':
        return <CartPage cart={cart} removeFromCart={removeFromCart} placeOrder={placeOrder} />;
      case 'about':
        return <AboutPage />;
      case 'feedback':
        return <FeedbackPage feedbacks={feedbacks} feedbackText={feedbackText} setFeedbackText={setFeedbackText} submitFeedback={submitFeedback} currentCustomer={currentCustomer} />;
      case 'dashboard':
        // Pass both filtered lists to the dashboard component
        return <OwnerDashboard firestoreOrders={{ received: filteredReceivedOrders, completed: filteredCompletedOrders }} filterText={filterText} setFilterText={setFilterText} handleCompleteOrder={handleCompleteOrder} handleUndoComplete={handleUndoComplete} />;
      case 'register':
        return <RegisterPage registerForm={registerForm} setRegisterForm={setRegisterForm} handleRegister={handleRegister} setPage={setPage} />;
      default:
        return <LoginPage loginForm={loginForm} setLoginForm={setLoginForm} handleLogin={handleLogin} setPage={setPage} setUser={setUser} />;
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentCustomer(null);
    setPage('login');
  };

  return (
    <div className="min-h-screen bg-neutral-100 font-sans text-gray-800">
      <header className="p-6 bg-amber-500 shadow-lg text-white flex justify-between items-center rounded-b-xl">
        <div className="flex items-center space-x-4">
          <h1 onClick={() => setPage('shop')} className="text-3xl font-bold tracking-tight cursor-pointer">
            Creamy Ballz
          </h1>
        </div>
        <nav className="flex items-center space-x-4">
          {user === 'customer' && (
            <>
              <button onClick={() => setPage('shop')} className="text-white hover:underline">Shop</button>
              <button onClick={() => setPage('about')} className="text-white hover:underline">About Us</button>
              <button onClick={() => setPage('feedback')} className="text-white hover:underline">Feedback</button>
              <button onClick={() => setPage('cart')} className="text-white hover:underline relative">
                Cart ({cart.length})
              </button>
            </>
          )}
          {user === 'owner' && (
            <span className="text-sm font-medium">Logged in as Owner</span>
          )}
          {user ? (
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-white text-amber-500 font-semibold rounded-full shadow-md hover:bg-gray-100 transition-colors"
            >
              Logout
            </button>
          ) : (
            <>
              <button onClick={() => setPage('register')} className="px-4 py-2 bg-white text-amber-500 font-semibold rounded-full shadow-md hover:bg-gray-100 transition-colors">
                Register
              </button>
              <button onClick={() => setPage('login')} className="px-4 py-2 bg-white text-amber-500 font-semibold rounded-full shadow-md hover:bg-gray-100 transition-colors">
                Login
              </button>
            </>
          )}
          <a
            href="https://www.instagram.com/creameeballz_/"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 transition-transform transform hover:scale-110"
          >
            <InstagramIcon />
          </a>
        </nav>
      </header>

      <main>{renderContent()}</main>

      <footer className="p-6 text-center text-gray-500 text-sm">
        <p>&copy; 2025 Creamy Ballz. All rights reserved.</p>
      </footer>
    </div>
  );
}

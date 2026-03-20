// ======================================================
// IMPORTS & SETUP
// ======================================================
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;


// ======================================================
// MIDDLEWARE
// ======================================================
app.use(express.json());

// Static file serving
app.use('/styles', express.static(path.join(__dirname, 'styles')));
app.use('/scripts', express.static(path.join(__dirname, 'scripts')));
app.use('/images', express.static(path.join(__dirname, 'images')));


// ======================================================
// VIEW ENGINE (PUG)
// ======================================================
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));


// ======================================================
// DATA LOADING (Streaming Services)
// ======================================================
let streamingServices = [];

const files = fs.readdirSync(path.join(__dirname, 'streamingServices'));

for (let file of files) {
    if (file.endsWith('.json')) {
        const data = fs.readFileSync(
            path.join(__dirname, 'streamingServices', file),
            'utf-8'
        );
        streamingServices.push(JSON.parse(data));
    }
}


// ======================================================
// IN-MEMORY ORDER STORAGE
// ======================================================
let orderHistory = [];


// ======================================================
// HELPER FUNCTIONS (Statistics)
// ======================================================

// Total number of movies ordered for a service
function calcTotalMovies(serviceName) {
    let count = 0;
    for (const order of orderHistory) {
        const moviesForService = order.movies[serviceName] || [];
        count += moviesForService.length;
    }
    return count;
}

// Total revenue (movies + fees)
function calcTotalSales(serviceName) {
    let total = 0;

    for (const order of orderHistory) {
        if (order.fees[serviceName])
            total += order.fees[serviceName];

        for (const movie of (order.movies[serviceName] || []))
            total += movie.price;
    }
    return total;
}

// Average order cost per service
function calcAvgOrder(serviceName) {
    let total = 0;
    let count = 0;

    for (const order of orderHistory) {
        if (!order.fees[serviceName]) continue;

        let orderTotal = order.fees[serviceName];

        for (const movie of (order.movies[serviceName] || []))
            orderTotal += movie.price;

        total += orderTotal;
        count++;
    }

    return count === 0 ? 0 : total / count;
}

// Most frequently ordered movie
function findMostPopular(serviceName) {
    let counts = {};

    for (const order of orderHistory) {
        for (const movie of (order.movies[serviceName] || [])) {
            counts[movie.id] = (counts[movie.id] || 0) + 1;
        }
    }

    let bestID = null;
    let bestCount = -1;

    for (const id in counts) {
        if (counts[id] > bestCount) {
            bestCount = counts[id];
            bestID = parseInt(id);
        }
    }

    const service = streamingServices.find(s => s.name === serviceName);
    if (!service || bestID === null) return "";

    const allMovies = Object.values(service.genres).flat();
    const movie = allMovies.find(m => m.id === bestID);

    return movie ? movie.title : "";
}

// Build full stats object
function buildStats() {
    return streamingServices.map(service => ({
        name: service.name,
        totalOrdered: calcTotalMovies(service.name),
        totalSales: calcTotalSales(service.name),
        avgCost: calcAvgOrder(service.name),
        mostPopular: findMostPopular(service.name)
    }));
}


// ======================================================
// ROUTES — PAGE RENDERING (HTML)
// ======================================================

// Home page
app.get('/', (req, res) => {
    res.render('home', { activePage: '/' });
});

// Order page
app.get('/order', (req, res) => {
    const basicServices = streamingServices.map(s => ({
        id: s.id,
        name: s.name,
        serviceFee: s.serviceFee,
        minOrder: s.minOrder
    }));

    res.render('orderForm', {
        activePage: '/order',
        services: basicServices
    });
});

// Statistics page
app.get('/stats', (req, res) => {
    res.render('stats', {
        activePage: '/stats',
        stats: buildStats()
    });
});

// Admin services list page
app.get('/services', (req, res) => {
    const basicServices = streamingServices.map(s => ({
        id: s.id,
        name: s.name
    }));

    res.render('services', {
        activePage: '/services',
        services: basicServices
    });
});


// ======================================================
// ROUTES — API (JSON)
// ======================================================

// Get basic service data (used by interact.js)
app.get('/api/services', (req, res) => {
    const basicServices = streamingServices.map(s => ({
        id: s.id,
        name: s.name,
        serviceFee: s.serviceFee,
        minOrder: s.minOrder
    }));

    res.json(basicServices);
});

// Get single service (HTML OR JSON)
app.get('/services/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const accept = req.headers.accept;

    const service = streamingServices.find(s => s.id === id);
    if (!service) return res.status(404).send("Service not found");

    // JSON (used by frontend JS)
    if (accept && accept.includes('application/json')) {
        return res.json(service);
    }

    // HTML page
    res.render('serviceInfo', {
        activePage: '/services',
        service: service
    });
});


// ======================================================
// ROUTES — ORDER HANDLING
// ======================================================

// Submit order
app.post('/submit-order', (req, res) => {
    try {
        orderHistory.push(req.body);

        res.render('stats', {
            activePage: '/stats',
            stats: buildStats()
        });

    } catch (e) {
        console.error(e);
        res.status(400).send('Invalid order data');
    }
});


// ======================================================
// ROUTES — SERVICE MANAGEMENT
// ======================================================

// Add new service
app.post('/services', (req, res) => {
    const { name } = req.body;

    if (!name || name.trim() === "") {
        return res.status(400).json({ error: "Name cannot be empty" });
    }

    const newID = streamingServices.length > 0
        ? Math.max(...streamingServices.map(s => s.id)) + 1
        : 1;

    const newService = {
        id: newID,
        name: name.trim(),
        serviceFee: 0,
        minOrder: 0,
        genres: {}
    };

    streamingServices.push(newService);
    res.json({ success: true, service: newService });
});

// Update service info
app.put('/services/:id', (req, res) => {
    const service = streamingServices.find(s => s.id === parseInt(req.params.id));
    if (!service) return res.status(404).send("Not found");

    const { name, serviceFee, minOrder } = req.body;

    service.name = name;
    service.serviceFee = serviceFee;
    service.minOrder = minOrder;

    res.json({ success: true });
});

// Delete service
app.delete('/services/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = streamingServices.findIndex(s => s.id === id);

    if (index === -1) {
        return res.status(404).json({ error: "Service not found" });
    }

    const serviceName = streamingServices[index].name;

    streamingServices.splice(index, 1);

    // Clean order history
    for (const order of orderHistory) {
        delete order.movies[serviceName];
        delete order.fees[serviceName];
    }

    res.json({ success: true });
});


// ======================================================
// ROUTES — GENRES
// ======================================================

// Add genre
app.post('/services/:id/genres', (req, res) => {
    const service = streamingServices.find(s => s.id === parseInt(req.params.id));
    if (!service) return res.status(404).send("Not found");

    const { genre } = req.body;

    if (!genre || service.genres[genre]) {
        return res.status(400).send("Invalid genre");
    }

    service.genres[genre] = [];
    res.json({ success: true });
});


// ======================================================
// ROUTES — MOVIES
// ======================================================

// Add movie
app.post('/services/:id/movies', (req, res) => {
    const service = streamingServices.find(s => s.id === parseInt(req.params.id));
    if (!service) return res.status(404).send("Not found");

    const { genre, title, description, year, price } = req.body;

    if (!service.genres[genre]) {
        return res.status(400).send("Invalid genre");
    }

    // Generate unique movie ID
    let maxID = 0;
    streamingServices.forEach(s => {
        Object.values(s.genres).flat().forEach(m => {
            if (m.id > maxID) maxID = m.id;
        });
    });

    const newMovie = {
        id: maxID + 1,
        title,
        description,
        year: parseInt(year),
        price: parseFloat(price)
    };

    service.genres[genre].push(newMovie);
    res.json({ success: true });
});

// Delete movie
app.delete('/services/:id/movies/:mid', (req, res) => {
    const service = streamingServices.find(s => s.id === parseInt(req.params.id));
    if (!service) return res.status(404).send("Service not found");

    const mid = parseInt(req.params.mid);
    let found = false;

    for (const genre in service.genres) {
        const index = service.genres[genre].findIndex(m => m.id === mid);
        if (index !== -1) {
            service.genres[genre].splice(index, 1);
            found = true;
            break;
        }
    }

    if (!found) return res.status(404).send("Movie not found");

    res.json({ success: true });
});


// ======================================================
// START SERVER
// ======================================================
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
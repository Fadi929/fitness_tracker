const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'workout.json');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Serve static files from the 'public' directory
app.use(express.static('public'));
// Middleware to log requests
app.use((req, res, next) => {
    console.log(`${req.method} request for '${req.url}'`);
    next();
});
// Route to get all items
app.get('/api/workout', (req, res) => {
    fs.readFile(DATA_FILE, 'utf8', (err, workout) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read data' });
        }
        res.json(JSON.parse(workout));
    });
}); 
// Route to add a new item
app.post('/api/workout', (req, res) => {
    const newItem = req.body;
    fs  .readFile(DATA_FILE, 'utf8', (err, workout) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read data' });
        }  
        const items = JSON.parse(workout);
        items.push(newItem);
        fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to write data' });
            }
            res.status(201).json(newItem);
        });
    });
});

app.put('/api/workout/', (req, res) => {
    const itemId = req.params.id;
    const updatedItem = req.body;
    fs.readFile(DATA_FILE, 'utf8', (err, workout) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read data' });
        } 
        let items = JSON.parse(workout);
        const itemIndex = items.findIndex(item => item.id === itemId);  
        if (itemIndex === -1) {
            return res.status(404).json({ error: 'Item not found' });
        }
        items[itemIndex] = updatedItem;
        fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to write data' });
            }
            res.json(updatedItem);
        });
    });
});

app.delete('/api/workout/', (req, res) => {
    const itemId = req.params.id;
    fs.readFile(DATA_FILE, 'utf8', (err, workout) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read data' });
        }   
        let items = JSON.parse(workout);
        items = items.filter(item => item.id !== itemId);       
        fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to write data' });
            }
            res.status(204).end();
        });
    });
});
// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
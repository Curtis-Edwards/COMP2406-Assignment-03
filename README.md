# Assignment #3  
## Name and Student Number  
Curtis Edwards - 101346818  

## Description:  
This project is a full-stack web application developed using Node.js, Express, Pug, HTML, CSS, and plain JavaScript.

The application allows users to browse movies from multiple streaming services, filter by genre, add/remove movies from an order, and submit rental orders.

Compared to Assignment #2, this version introduces:
- Pug templates for dynamic HTML rendering  
- Admin functionality to manage streaming services  
- Ability to add/remove services, genres, and movies  
- Ability to edit service details (name, fees, minimum order)  
- RESTful API routes with both HTML and JSON responses  

## Files:  

**views/home.pug**  
  * Landing page of the application  

**views/orderForm.pug**  
  * Displays streaming services and movies  
  * Allows users to build and submit an order  

**views/stats.pug**  
  * Displays statistics about submitted orders  

**views/services.pug**  
  * Admin page listing all streaming services  
  * Allows adding and removing services  

**views/serviceInfo.pug**  
  * Displays and edits a single streaming service  
  * Allows adding/removing genres and movies  

**styles/styles.css**  
  * Controls the visual layout and styling of all pages  

**scripts/interact.js**  
  * Handles order page logic (services, movies, orders)  

**scripts/services.js**  
  * Handles admin service list (add/delete services)  

**scripts/serviceInfo.js**  
  * Handles editing services, genres, and movies  

**server.js**  
  * Node.js Express server  
  * Serves Pug pages and static files  
  * Implements API endpoints for services, movies, genres, and orders  

**streamingServices/*.json**  
  * JSON files containing streaming service and movie data  

**images/**  
  * Contains icons and images used throughout the application  

## Additional Notes  

- Data is stored in memory (no database), so changes reset when the server restarts  
- Movie IDs are unique across all streaming services  

AI tools (ChatGPT) were used for debugging assistance and conceptual clarification during development.

All code was written, understood, and tested by myself.
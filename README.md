# News Navigator

A modern, responsive web application for discovering and searching news articles from around the world. Built with vanilla JavaScript, HTML5, and CSS3, powered by the NewsAPI.

## Features

✨ **Key Features:**
- 🔄 Real-time news fetching from NewsAPI
- 🔍 Debounced search functionality for optimized API usage
- 📱 Fully responsive design with CSS Grid layout
- 🌙 Dark theme with transparent card styling
- ⏳ Loading spinner for better UX
- ⚠️ Robust error handling with retry functionality
- 📂 Category-based news filtering (Business, Technology, Sports, Entertainment, Health, Science)
- 🎨 Professional, modern UI with smooth animations
- ♿ Semantic HTML5 for accessibility

## Tech Stack

- **HTML5** - Semantic markup structure
- **CSS3** - Grid layout, Flexbox, CSS variables, animations, responsive design
- **JavaScript (ES6+)** - Async/await, debouncing, event handling
- **NewsAPI** - Free tier news data source (https://newsapi.org)

## Installation

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- NewsAPI key (free from https://newsapi.org)

### Setup

1. **Clone or download this repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/News-Navigator.git
   cd News-Navigator
   ```

2. **Create a `.env` file** in the project root:
   ```
   VITE_NEWS_API_KEY=your_api_key_here
   ```
   Get your free API key from [NewsAPI.org](https://newsapi.org)

3. **Run a local server** (choose one):
   
   **Python 3:**
   ```bash
   python -m http.server 8000
   ```
   
   **Python 2:**
   ```bash
   python -m SimpleHTTPServer 8000
   ```
   
   **Node.js (with http-server):**
   ```bash
   npx http-server -p 8000
   ```

4. **Open in browser:**
   Navigate to `http://localhost:8000`

## Usage

### Browse News by Category
- Click on category buttons (Business, Technology, Sports, etc.) in the navigation bar
- News articles will load automatically with a loading spinner

### Search Articles
- Type in the search bar to find articles by keyword
- Search is debounced (500ms delay) to optimize API calls
- Press Enter to search immediately without waiting

### View Article Details
- Click "Read More" on any card to open the full article
- Articles open in a new tab with the original source

### Error Handling
- If an API error occurs, a friendly error message appears
- Click the "Retry" button to fetch news again

## File Structure

```
News-Navigator/
├── index.html        # Semantic HTML structure
├── style.css         # Responsive styling with CSS Grid
├── app.js            # Main application logic
├── .gitignore        # Git security configuration
├── .env.example      # Environment variable template
└── README.md         # This file
```

## API Configuration

### NewsAPI Endpoints Used

**Top Headlines by Category:**
```
GET https://newsapi.org/v2/top-headlines?category={category}&language=en&pageSize=12
```

**Search Everything:**
```
GET https://newsapi.org/v2/everything?q={query}&sortBy=publishedAt&pageSize=12
```

### Rate Limits
- Free tier: 100 requests per day
- The app is optimized with debouncing to minimize API calls

## Features in Detail

### Debounced Search
- Waits 500ms after you stop typing before making API call
- Press Enter to search immediately
- Reduces unnecessary API requests and quota usage

### Responsive Design
Optimized for:
- 📱 Mobile (320px and up)
- 📱 Tablet (768px and up)
- 💻 Desktop (1024px and up)
- 🖥️ Large screens (1280px and up)

### Error Handling
Handles:
- Network failures
- API rate limiting (429 errors)
- Authentication issues (401 errors)
- Invalid API responses
- User-friendly error messages with retry button

## Security

- ✅ API key stored in `.env` file (not in version control)
- ✅ `.gitignore` prevents sensitive files from being committed
- ✅ `.env.example` documents required variables
- ✅ Safe to share code publicly on GitHub

## Customization

### Change Colors
Edit CSS variables in `style.css`:
```css
:root {
  --primary-color: #2563eb;
  --secondary-color: #1e293b;
  --accent-color: #f97316;
  --danger-color: #dc2626;
}
```

### Add/Remove Categories
Edit the navigation links in `index.html` and corresponding data attributes

### Adjust Article Limit
In `app.js`, change `pageSize` parameter (default: 12)

## Deployment

### For GitHub Code-Only Hosting
Your code is already configured:
```bash
git push origin main
```
Your `.env` file will NOT be committed (protected by `.gitignore`)

### For Live Deployment
Deploy to: Netlify, Vercel, GitHub Pages, or any web host
- Set environment variable `VITE_NEWS_API_KEY` on hosting platform
- Code will automatically read from environment instead of `.env` file

## Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Troubleshooting

**"News won't load"**
- Check your API key in `.env` file
- Verify you haven't exceeded daily API limit (100 requests/day free tier)
- Check browser console for errors (F12 → Console tab)

**"Search not working"**
- Make sure API key is valid
- Check network tab in browser DevTools (F12 → Network)

**"Page looks broken"**
- Clear browser cache (Ctrl+Shift+Delete)
- Try a different browser
- Check if JavaScript is enabled

## Contributing

Feel free to fork this project and submit pull requests for improvements!

## License

This project is open source and available under the MIT License.

## Acknowledgments

- [NewsAPI.org](https://newsapi.org) - News data provider
- Icons and design inspiration from modern web standards

---

**Built with ❤️ for news enthusiasts**

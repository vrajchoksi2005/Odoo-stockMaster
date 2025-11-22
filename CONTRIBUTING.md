# Contributing to StockMaster

First off, thank you for considering contributing to StockMaster! It's people like you that make StockMaster such a great tool.

## 🌟 How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

**Bug Report Template:**
```markdown
**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior**
A clear description of what you expected to happen.

**Screenshots**
If applicable, add screenshots to help explain your problem.

**Environment:**
 - OS: [e.g. Windows 11, macOS 14, Ubuntu 22.04]
 - Browser: [e.g. Chrome 120, Firefox 121]
 - Node Version: [e.g. 18.17.0]
 - MongoDB Version: [e.g. 6.0.11]

**Additional context**
Add any other context about the problem here.
```

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Clear title and description** of the enhancement
- **Use case**: Explain why this enhancement would be useful
- **Proposed solution**: If you have ideas on how to implement it
- **Alternatives considered**: Any alternative solutions you've thought about

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Make your changes** following our coding standards
3. **Test your changes** thoroughly
4. **Update documentation** if you're changing functionality
5. **Write clear commit messages** following conventional commits
6. **Submit a pull request** with a comprehensive description

## 🔧 Development Setup

### Prerequisites
- Node.js v18+
- MongoDB v6+
- Git

### Setup Steps

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/your-username/stockmaster.git
   cd stockmaster
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running
   mongod
   ```

5. **Seed the database** (optional)
   ```bash
   cd backend
   npm run seed
   ```

6. **Start development servers**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

## 📝 Coding Standards

### JavaScript/React Style Guide

We follow the **Airbnb JavaScript Style Guide** with some modifications:

#### General Rules
- Use **2 spaces** for indentation
- Use **single quotes** for strings
- Always use **semicolons**
- Use **camelCase** for variables and functions
- Use **PascalCase** for React components and classes
- Use **UPPER_CASE** for constants

#### React Best Practices
```javascript
// ✅ Good
const ProductCard = ({ product, onEdit }) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleClick = async () => {
    setIsLoading(true);
    await onEdit(product.id);
    setIsLoading(false);
  };

  return (
    <div className="product-card">
      <h3>{product.name}</h3>
      <button onClick={handleClick} disabled={isLoading}>
        Edit
      </button>
    </div>
  );
};

// ❌ Bad
const product_card = (props) => {
  var loading = false
  
  function click() {
    loading = true
    props.onEdit(props.product.id)
  }

  return <div><h3>{props.product.name}</h3></div>
}
```

#### Backend Best Practices
```javascript
// ✅ Good - Use async/await with try-catch
exports.getProducts = async (req, res, next) => {
  try {
    const products = await Product.find()
      .populate('category')
      .limit(10);
    
    res.status(200).json({
      success: true,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// ❌ Bad - Nested callbacks
exports.getProducts = (req, res) => {
  Product.find((err, products) => {
    if (err) {
      res.status(500).json({ error: err });
    } else {
      res.status(200).json(products);
    }
  });
};
```

### Commit Message Guidelines

We use **Conventional Commits** specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, missing semicolons, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks, dependency updates
- `ci`: CI/CD changes

**Examples:**
```bash
feat(products): add bulk import functionality
fix(auth): resolve token expiration issue
docs(readme): update installation instructions
refactor(dashboard): optimize stats calculation
perf(api): add caching for product queries
```

### File Naming Conventions

- **Components**: `PascalCase.jsx` (e.g., `ProductCard.jsx`)
- **Utilities**: `camelCase.js` (e.g., `formatCurrency.js`)
- **Constants**: `UPPER_CASE.js` (e.g., `API_CONSTANTS.js`)
- **Styles**: `kebab-case.css` (e.g., `product-card.css`)

## 🧪 Testing Guidelines

### Frontend Testing
```bash
cd frontend
npm test
```

- Write tests for new components
- Ensure all tests pass before submitting PR
- Aim for >80% code coverage

### Backend Testing
```bash
cd backend
npm test
```

- Write unit tests for controllers
- Write integration tests for API endpoints
- Test edge cases and error scenarios

## 📋 Pull Request Process

1. **Update the README.md** with details of changes if applicable
2. **Update the CHANGELOG.md** following the existing format
3. **Ensure all tests pass** and code follows style guidelines
4. **Update documentation** for any changed functionality
5. **Request review** from maintainers
6. **Address review feedback** promptly
7. **Squash commits** if requested before merging

### PR Description Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## How Has This Been Tested?
Describe the tests you ran to verify your changes

## Checklist
- [ ] My code follows the style guidelines
- [ ] I have performed a self-review
- [ ] I have commented my code where necessary
- [ ] I have updated the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix/feature works
- [ ] New and existing tests pass locally
- [ ] Any dependent changes have been merged

## Screenshots (if applicable)
Add screenshots to show visual changes
```

## 🏗️ Project Structure Guidelines

### Adding New Features

When adding a new feature:

1. **Backend**: Create model → controller → routes → middleware (if needed)
2. **Frontend**: Create component → add to pages → integrate API → add routing
3. **Documentation**: Update API docs and user guides

### Folder Organization

**Backend:**
```
src/
├── models/           # Mongoose schemas
├── controllers/      # Business logic
├── routes/          # API endpoints
├── middleware/      # Custom middleware
├── utils/           # Helper functions
└── jobs/            # Background tasks
```

**Frontend:**
```
src/
├── components/
│   ├── common/      # Reusable UI components
│   └── layout/      # Layout components
├── pages/           # Route pages
├── context/         # React Context
├── services/        # API calls
└── utils/           # Helper functions
```

## 🎨 UI/UX Guidelines

### Design Principles
- **Consistency**: Follow existing design patterns
- **Accessibility**: Ensure WCAG 2.1 AA compliance
- **Responsiveness**: Test on mobile, tablet, and desktop
- **Performance**: Optimize images and minimize bundle size

### Color Palette
- Primary: `#1e40af` (Blue)
- Success: `#10b981` (Green)
- Warning: `#f59e0b` (Amber)
- Danger: `#ef4444` (Red)
- Background: `#f8fafc` (Light Gray)

### Component Guidelines
- Use existing components from `/components/common/`
- Follow Tailwind CSS utility classes
- Maintain consistent spacing (4px/8px/12px/16px/24px)
- Add hover states and transitions
- Include loading states

## 🐛 Debugging Tips

### Backend Debugging
```javascript
// Add debug logs
const debug = require('debug')('stockmaster:controller');
debug('Processing request:', req.body);
```

### Frontend Debugging
```javascript
// Use React DevTools
// Add console.log statements
console.log('Component state:', state);
```

### Common Issues
- **Port conflicts**: Check if ports 5000/5173 are in use
- **MongoDB connection**: Verify MONGO_URI in .env
- **CORS errors**: Check CLIENT_URL configuration
- **Authentication issues**: Verify JWT_SECRET is set

## 📚 Resources

- [React Documentation](https://react.dev/)
- [Express.js Guide](https://expressjs.com/)
- [MongoDB Manual](https://docs.mongodb.com/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Mongoose Documentation](https://mongoosejs.com/docs/)

## 💬 Community

- **GitHub Discussions**: Ask questions and share ideas
- **Issue Tracker**: Report bugs and request features
- **Pull Requests**: Submit your contributions

## 📄 License

By contributing to StockMaster, you agree that your contributions will be licensed under the MIT License.

---

## 🙏 Thank You!

Your contributions make StockMaster better for everyone. We appreciate your time and effort!

**Questions?** Open an issue or reach out to the maintainers.

---

**Happy Coding! 🚀**

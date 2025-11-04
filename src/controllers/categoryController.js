// Mock data for categories
let categories = [
  {
    id: '1',
    name: 'Home Cleaning',
    description: 'Professional home cleaning services',
    services: ['Deep Cleaning', 'Regular Cleaning', 'Kitchen Cleaning'],
    icon: '🏠',
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Plumbing',
    description: 'Expert plumbing services',
    services: ['Pipe Repair', 'Tap Installation', 'Drain Cleaning'],
    icon: '🔧',
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Electrical Work',
    description: 'Licensed electrician services',
    services: ['Wiring', 'Switch Installation', 'Appliance Repair'],
    icon: '⚡',
    createdAt: new Date().toISOString()
  },
  {
    id: '4',
    name: 'AC Repair',
    description: 'AC repair and maintenance',
    services: ['AC Servicing', 'AC Installation', 'Gas Refilling'],
    icon: '❄️',
    createdAt: new Date().toISOString()
  },
  {
    id: '5',
    name: 'Painting',
    description: 'Professional painting services',
    services: ['Interior Painting', 'Exterior Painting', 'Texture Painting'],
    icon: '🎨',
    createdAt: new Date().toISOString()
  },
  {
    id: '6',
    name: 'Carpentry',
    description: 'Expert carpentry services',
    services: ['Furniture Repair', 'Door Repair', 'Custom Furniture'],
    icon: '🪚',
    createdAt: new Date().toISOString()
  }
];

// @desc Get all categories
// @route GET /api/categories
// @access Public
exports.getAllCategories = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get category by ID
// @route GET /api/categories/:id
// @access Public
exports.getCategoryById = async (req, res, next) => {
  try {
    const category = categories.find(c => c.id === req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.status(200).json({
      success: true,
      data: category
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get services under a category
// @route GET /api/categories/:id/services
// @access Public
exports.getCategoryServices = async (req, res, next) => {
  try {
    const category = categories.find(c => c.id === req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.status(200).json({
      success: true,
      category: category.name,
      count: category.services.length,
      data: category.services
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create new category (Admin only - for now anyone can create)
// @route POST /api/categories
// @access Public
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description, services, icon } = req.body;

    if (!name || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name and description'
      });
    }

    const newCategory = {
      id: String(categories.length + 1),
      name,
      description,
      services: services || [],
      icon: icon || '📦',
      createdAt: new Date().toISOString()
    };

    categories.push(newCategory);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: newCategory
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
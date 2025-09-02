export const MESSAGES = {
  // Product messages
  PRODUCT_CREATED: 'Product created successfully.',
  PRODUCT_UPDATED: 'Product updated successfully.',
  PRODUCT_DELETED: 'Product deleted successfully.',
  PRODUCT_NOT_FOUND: 'Product not found.',
  PRODUCTS_RETRIEVED: 'Products retrieved successfully.',
  PRODUCT_RETRIEVED: 'Product retrieved successfully.',

  // User messages
  USER_CREATED: 'User created successfully.',
  USER_UPDATED: 'User updated successfully.',
  USER_DELETED: 'User deleted successfully.',
  USER_NOT_FOUND: 'User not found.',
  USERS_RETRIEVED: 'Users retrieved successfully.',
  USER_RETRIEVED: 'User retrieved successfully.',
  USER_ALREADY_EXISTS: 'User already exists.',
  INVALID_CREDENTIALS: 'Invalid credentials.',
  LOGIN_SUCCESSFUL: 'Login successful.',
  LOGOUT_SUCCESSFUL: 'Logout successful.',
  ACCOUNT_DISABLED: 'Account is disabled.',
  TOKEN_REFRESHED: 'Token refreshed successfully.',

  // Order messages
  ORDER_CREATED: 'Order created successfully.',
  ORDER_UPDATED: 'Order updated successfully.',
  ORDER_DELETED: 'Order deleted successfully.',
  ORDER_NOT_FOUND: 'Order not found.',
  ORDERS_RETRIEVED: 'Orders retrieved successfully.',
  ORDER_RETRIEVED: 'Order retrieved successfully.',

  // Category messages
  CATEGORY_CREATED: 'Category created successfully.',
  CATEGORY_UPDATED: 'Category updated successfully.',
  CATEGORY_DELETED: 'Category deleted successfully.',
  CATEGORY_NOT_FOUND: 'Category not found.',
  CATEGORIES_RETRIEVED: 'Categories retrieved successfully.',
  CATEGORY_RETRIEVED: 'Category retrieved successfully.',
  CATEGORY_ALREADY_EXISTS: 'Category already exists.',
  CATEGORY_HAS_PRODUCTS: 'Cannot delete category with existing products.',

  // Authentication & Authorization messages
  TOKEN_MISSING: 'Authentication token is missing.',
  TOKEN_INVALID: 'Authentication token is invalid.',
  TOKEN_EXPIRED: 'Authentication token has expired.',
  ACCESS_DENIED: 'Access denied. Insufficient permissions.',
  INSUFFICIENT_PERMISSIONS:
    'You do not have permission to perform this action.',

  // Validation messages
  VALIDATION_ERROR: 'Invalid request data.',
  REQUIRED_FIELD: 'This field is required.',
  INVALID_EMAIL: 'Please provide a valid email address.',
  INVALID_PASSWORD: 'Password must be at least 6 characters long.',
  INVALID_PRICE: 'Price must be a positive number.',
  INVALID_QUANTITY: 'Quantity must be a positive integer.',

  // Error messages
  SERVER_ERROR: 'An unexpected error occurred. Please try again later.',
  RATE_LIMIT: 'Too many requests, please try again later.',
  UNAUTHORIZED: 'Unauthorized access.',
  FORBIDDEN: 'Access forbidden.',
  NOT_FOUND: 'Resource not found.',
  BAD_REQUEST: 'Bad request.',

  // Health check messages
  HEALTH_CHECK_SUCCESS: 'API is running successfully.',
  DATABASE_CONNECTED: 'Database connected successfully.',
  DATABASE_ERROR: 'Database connection error.',

  // General messages
  SUCCESS: 'Operation completed successfully.',
  FAILURE: 'Operation failed.',
  NO_DATA_FOUND: 'No data found.',
  DATA_RETRIEVED: 'Data retrieved successfully.',
};

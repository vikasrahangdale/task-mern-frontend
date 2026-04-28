import { AppConfig } from '../types/config';

export const demoConfig: AppConfig = {
  name: "NexGen Store Manager",
  theme: {
    primaryColor: "#6366f1",
    darkMode: true
  },
  resources: [
    {
      name: 'products',
      label: 'Products',
      schema: {
        name: { type: 'string', label: 'Product Name', required: true },
        price: { type: 'number', label: 'Price', required: true },
        stock: { type: 'number', label: 'Stock Level', default: 0 },
        category: { type: 'select', label: 'Category', enum: ['Electronics', 'Clothing', 'Home', 'Books'] },
        description: { type: 'string', label: 'Description' }
      }
    },
    {
      name: 'orders',
      label: 'Orders',
      schema: {
        orderId: { type: 'string', label: 'Order ID', required: true, unique: true },
        customerName: { type: 'string', label: 'Customer Name', required: true },
        totalAmount: { type: 'number', label: 'Total Amount' },
        status: { type: 'select', label: 'Status', enum: ['Pending', 'Shipped', 'Delivered'], default: 'Pending' }
      }
    },
    {
      name: 'users',
      label: 'Staff Users',
      schema: {
        email: { type: 'string', label: 'Email Address', required: true, unique: true },
        password: { type: 'string', label: 'Password', required: true },
        role: { type: 'select', label: 'Role', enum: ['admin', 'editor', 'viewer'], default: 'viewer' }
      }
    }
  ],
  pages: [
    {
      path: '/',
      title: 'Dashboard Overview',
      components: [
        { type: 'stats', title: 'Store Statistics', props: { items: [
          { label: 'Total Products', value: '120', icon: 'Package' },
          { label: 'Active Orders', value: '45', icon: 'ShoppingCart' },
          { label: 'Revenue', value: '$12,400', icon: 'DollarSign' }
        ] } },
        { 
          type: 'chart', 
          resource: 'products', 
          title: 'Products by Category', 
          props: { chartType: 'pie', groupBy: 'category' } 
        },
        { type: 'csv-import', resource: 'products' },
        { type: 'table', resource: 'products', title: 'Recent Products' },
        { type: 'form', resource: 'products', title: 'Add New Product' }
      ]
    },
    {
      path: '/orders',
      title: 'Order Management',
      components: [
        { 
          type: 'chart', 
          resource: 'orders', 
          title: 'Order Status Distribution', 
          props: { chartType: 'bar', groupBy: 'status' } 
        },
        { type: 'table', resource: 'orders', title: 'All Orders' }
      ]
    }
  ],
  navigation: {
    title: "Store Management",
    items: [
      { label: 'Dashboard', path: '/', icon: 'LayoutDashboard' },
      { label: 'Orders', path: '/orders', icon: 'ShoppingCart' }
    ]
  }
};

export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'select';

export interface FieldConfig {
  type: FieldType;
  label?: string;
  placeholder?: string;
  required?: boolean;
  unique?: boolean;
  enum?: string[];
  default?: any;
}

export interface ResourceConfig {
  name: string;
  label?: string;
  schema: Record<string, FieldConfig>;
}

export interface ComponentConfig {
  type: 'form' | 'table' | 'dashboard' | 'chart' | 'stats';
  resource?: string;
  title?: string;
  props?: Record<string, any>;
}

export interface PageConfig {
  path: string;
  title: string;
  components: ComponentConfig[];
}

export interface AppConfig {
  name: string;
  theme?: {
    primaryColor?: string;
    darkMode?: boolean;
  };
  resources: ResourceConfig[];
  pages: PageConfig[];
  navigation: {
    title: string;
    items: { label: string; path: string; icon?: string }[];
  };
}

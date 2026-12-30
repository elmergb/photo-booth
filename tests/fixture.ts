import application from '../config/application.json';
import products from '../config/products.json';
import layouts from '../config/layouts.json';
import styles from '../config/templates.json';
import {validateCatalog} from '../src/shared/catalog';
export const raw={application,products,layouts,...styles};
export const catalog=validateCatalog(raw);

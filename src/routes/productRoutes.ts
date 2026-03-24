import { Router } from 'express';
import { getProducts, getProductById, getCategories, getBrands } from '../controllers/productController';

const router = Router();

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/brands', getBrands);
router.get('/:id', getProductById);

export default router;
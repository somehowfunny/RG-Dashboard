import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import salesRouter from "./sales";
import customersRouter from "./customers";
import productsRouter from "./products";
import ordersRouter from "./orders";
import employeesRouter from "./employees";
import rgRouter from "./rg";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/dashboard", dashboardRouter);
router.use("/sales", salesRouter);
router.use("/customers", customersRouter);
router.use("/products", productsRouter);
router.use("/orders", ordersRouter);
router.use("/employees", employeesRouter);
router.use("/rg", rgRouter);

export default router;

import { Router, type IRouter } from "express";
import healthRouter from "./health";
import destinationsRouter from "./destinations";
import alertsRouter from "./alerts";
import emergencyContactsRouter from "./emergency_contacts";
import incidentsRouter from "./incidents";
import tipsRouter from "./tips";
import advisorRouter from "./advisor";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/destinations", destinationsRouter);
router.use("/alerts", alertsRouter);
router.use("/emergency-contacts", emergencyContactsRouter);
router.use("/incidents", incidentsRouter);
router.use("/tips", tipsRouter);
router.use(advisorRouter);

export default router;

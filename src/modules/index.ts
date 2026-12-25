import { Router } from "express";
import { authenticationRouter } from "./authentication";

const router = Router();

router.use("/auth", authenticationRouter);

export default router;

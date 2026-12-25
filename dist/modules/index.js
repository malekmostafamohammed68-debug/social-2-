"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authentication_1 = require("./authentication");
const router = (0, express_1.Router)();
router.use("/auth", authentication_1.authenticationRouter);
exports.default = router;

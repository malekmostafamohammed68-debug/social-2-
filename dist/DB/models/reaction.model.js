"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactionModel = void 0;
const mongoose_1 = require("mongoose");
const reactionSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    targetType: { type: String, enum: ["POST", "COMMENT"], required: true },
    targetId: { type: mongoose_1.Schema.Types.ObjectId, required: true, index: true },
    type: {
        type: String,
        enum: ["LIKE", "LOVE", "HAHA", "SAD", "ANGRY"],
        default: "LIKE",
    },
}, { timestamps: true });
reactionSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });
exports.ReactionModel = (0, mongoose_1.model)("Reaction", reactionSchema);

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reactionRepository = exports.ReactionRepository = void 0;
const mongoose_1 = require("mongoose");
const reaction_model_1 = require("../models/reaction.model");
class ReactionRepository {
    findOne(filter) {
        return reaction_model_1.ReactionModel.findOne({
            userId: new mongoose_1.Types.ObjectId(filter.userId),
            targetType: filter.targetType,
            targetId: new mongoose_1.Types.ObjectId(filter.targetId),
        });
    }
    create(data) {
        return reaction_model_1.ReactionModel.create({
            userId: new mongoose_1.Types.ObjectId(data.userId),
            targetType: data.targetType,
            targetId: new mongoose_1.Types.ObjectId(data.targetId),
            type: data.type,
        });
    }
    updateType(id, type) {
        return reaction_model_1.ReactionModel.findByIdAndUpdate(id, { $set: { type } }, { new: true });
    }
    deleteById(id) {
        return reaction_model_1.ReactionModel.findByIdAndDelete(id);
    }
    async getSummary(targetType, targetId) {
        const objectId = new mongoose_1.Types.ObjectId(targetId);
        const rows = await reaction_model_1.ReactionModel.aggregate([
            { $match: { targetType, targetId: objectId } },
            { $group: { _id: "$type", count: { $sum: 1 } } },
        ]);
        const breakdown = {};
        let total = 0;
        for (const row of rows) {
            breakdown[row._id] = row.count;
            total += row.count;
        }
        return { total, breakdown };
    }
}
exports.ReactionRepository = ReactionRepository;
exports.reactionRepository = new ReactionRepository();

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseRepository = void 0;
class DatabaseRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    async create(data) {
        return this.model.create(data);
    }
    async findOne(filter, projection, options) {
        return this.model.findOne(filter, projection, options);
    }
    async findById(id, projection, options) {
        return this.model.findById(id, projection, options);
    }
    async findLean(filter, projection) {
        return this.model.find(filter, projection).lean();
    }
    async updateOne(filter, update, options) {
        return this.model.updateOne(filter, update, options);
    }
    async findOneAndUpdate(filter, update, options = { new: true }) {
        return this.model.findOneAndUpdate(filter, update, options);
    }
    async deleteOne(filter) {
        return this.model.deleteOne(filter);
    }
    async findOneAndDelete(filter) {
        return this.model.findOneAndDelete(filter);
    }
}
exports.DatabaseRepository = DatabaseRepository;

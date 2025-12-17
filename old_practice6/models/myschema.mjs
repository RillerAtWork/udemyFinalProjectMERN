export const studentSchema = {
  settings: {
    name: { type: String, required: [true, "一定要填姓名"], maxlength: 25 },
    age: {
      type: Number,
      min: [0, "年齡不能小於0"],
      required: [true, "一定要填年齡"],
    },
    major: {
      type: String,
      required: function () {
        return this.scholarship.merit >= 2000;
      },
      enum: [
        "Finance",
        "Mathematics",
        "Enviroment Engineering",
        "Pychology",
        "Love Mechanism",
      ],
    },
    scholarship: {
      merit: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
  },
  tools: {
    methods: {
      printTotalScholarship() {
        return this.scholarship.merit + this.scholarship.other;
      },
    },
    statics: {
      toDotNotation(obj, withoutArray = true, prefix = "", result = {}) {
        if (
          typeof obj !== "object" ||
          Object.keys(obj).length <= 0 ||
          (Array.isArray(obj) && withoutArray)
        ) {
          return;
        }
        for (const k in obj) {
          if (
            typeof obj[k] === "object" &&
            (!Array.isArray(obj[k]) || withoutArray)
          )
            this.toDotNotation(obj[k], withoutArray, k, result);
          else {
            const path = prefix === "" ? k : `${prefix}.${k}`;
            if (obj[k] !== null && obj[k] !== undefined && obj[k] !== "")
              result[path] = obj[k];
          }
        }
        return result;
      },
      async findInCollection(q, lean = false) {
        try {
          return lean
            ? await this.find(q).lean().exec()
            : await this.find(q).exec();
        } catch (err) {
          throw err;
        }
      },
      async saveIntoCollection(data) {
        const newObject = new this(data);
        try {
          return await newObject.save();
        } catch (err) {
          throw err;
        }
      },
      async updateOneIntoCollection(q, updateq, option = {}) {
        try {
          return await this.updateOne(q, updateq, option).exec();
        } catch (err) {
          throw err;
        }
      },
      async updateManyIntoCollection(q, updateq, option = {}) {
        try {
          return await this.updateMany(q, updateq, option).exec();
        } catch (err) {
          throw err;
        }
      },
      async findOneAndUpdateIntoCollection(q, updateq, option = {}) {
        try {
          return await this.findOneAndUpdate(q, updateq, option).exec();
        } catch (err) {
          throw err;
        }
      },
      async replaceOneIntoCollection(q, updateq, option = {}) {
        try {
          return await this.replaceOne(q, updateq, option).exec();
        } catch (err) {
          throw err;
        }
      },
      async deleteOneFromCollection(q) {
        try {
          return await this.deleteOne(q).exec();
        } catch (err) {
          throw err;
        }
      },
      async deleteManyFromCollection(q) {
        try {
          return await this.deleteMany(q).exec();
        } catch (err) {
          throw err;
        }
      },
    },
  },
};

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
      async findInCollection(q) {
        try {
          return await this.find(q).exec();
        } catch (err) {
          return err;
        }
      },
      async saveIntoCollection(data) {
        const newObject = new this(data);
        return await newObject.save().then((saved) => {
          console.log("Saved");
          console.log(saved);
          return msg;
        });
      },
      async updateOneIntoCollection(q, updateq, option) {
        return await this.updateOne(q, updateq, option)
          .exec()
          .then((msg) => {
            console.log(msg);
            return msg;
          })
          .catch((err) => {
            console.log(err);
            return err;
          });
      },
      async updateManyIntoCollection(q, updateq, option) {
        return await this.updateMany(q, updateq, option)
          .exec()
          .then((msg) => {
            console.log(msg);
            return msg;
          })
          .catch((err) => {
            console.log(err);
            return err;
          });
      },
      async findOneAndUpdateIntoCollection(q, updateq, option) {
        option["new"] = true;
        return await this.findOneAndUpdate(q, updateq, option)
          .exec()
          .then((msg) => {
            console.log(msg);
            return msg;
          })
          .catch((err) => {
            console.log(err);
            return err;
          });
      },
      async replaceOneIntoCollection(q, updateq, option) {
        return await this.replaceOne(q, updateq, option)
          .exec()
          .then((msg) => {
            console.log(msg);
            return msg;
          })
          .catch((err) => {
            console.log(err);
            return err;
          });
      },
      async deleteOneFromCollection(q) {
        return await this.deleteOne(q)
          .exec()
          .then((msg) => {
            console.log(msg);
            return msg;
          })
          .catch((err) => {
            console.log(err);
            return err;
          });
      },
      async deleteManyFromCollection(q) {
        return await this.deleteMany(q)
          .exec()
          .then((msg) => {
            console.log(msg);
            return msg;
          })
          .catch((err) => {
            console.log(err);
            return err;
          });
      },
    },
  },
};

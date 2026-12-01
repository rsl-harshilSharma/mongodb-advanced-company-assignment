// MongoDB Advanced Assignment — Tasks 1–5
// Run with: mongosh < mongodb-advanced-assignment.js
// WARNING: This script drops and recreates company_advanced for a clean run.

const companyDb = db.getSiblingDB("company_advanced");
companyDb.dropDatabase();

// Task 1: Schema Validation and Data Creation
companyDb.createCollection("employees", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "departmentId", "experience", "active"],
      properties: {
        name: { bsonType: "string" },
        departmentId: { bsonType: "int" },
        experience: { bsonType: "int" },
        active: { bsonType: "bool" }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

companyDb.employees.insertMany([
  {
    _id: 1,
    name: "John",
    departmentId: 10,
    skills: ["Java", "MongoDB"],
    experience: 4,
    active: true,
    certifications: [
      { name: "MongoDB", status: "Expired", expiryYear: 2026 }
    ]
  },
  {
    _id: 2,
    name: "Alice",
    departmentId: 10,
    skills: ["Python", "MongoDB"],
    experience: 6,
    active: true,
    certifications: [
      { name: "MongoDB", status: "Active", expiryYear: 2028 }
    ]
  },
  {
    _id: 3,
    name: "David",
    departmentId: 20,
    skills: ["Communication"],
    experience: 3,
    active: false,
    certifications: [
      { name: "Communication", status: "Active", expiryYear: 2027 }
    ]
  }
]);

// Expected validation failure: catch it so the remaining tasks still run.
try {
  companyDb.employees.insertOne({
    _id: 99,
    name: 123,
    departmentId: "HR",
    experience: "one",
    active: "yes"
  });
  print("ERROR: invalid employee unexpectedly passed schema validation");
} catch (error) {
  print(`Invalid employee rejected by schema validation (error code ${error.code})`);
}

print("Task 1 verification");
printjson({
  validEmployeeCount: companyDb.employees.countDocuments(),
  invalidEmployee: companyDb.employees.findOne({ _id: 99 })
});

// Task 2: Advanced Array Queries and Updates

// Task 2.1: Find one employee with an active MongoDB certification.
print("Task 2.1: Active MongoDB certifications");
printjson(companyDb.employees.find(
  {
    certifications: {
      $elemMatch: { name: "MongoDB", status: "Active" }
    }
  },
  { _id: 0, name: 1, certifications: 1 }
).toArray());

// Task 2.2: Use the positional operator to update John's matching certification.
print("Task 2.2: Activate John's MongoDB certification");
printjson(companyDb.employees.updateOne(
  {
    name: "John",
    certifications: {
      $elemMatch: { name: "MongoDB", status: "Expired" }
    }
  },
  { $set: { "certifications.$.status": "Active" } }
));

// Task 2.3: Update only certification elements expiring before 2027.
print("Task 2.3: Mark certifications expiring before 2027 as Renewal Due");
printjson(companyDb.employees.updateMany(
  {},
  { $set: { "certifications.$[cert].status": "Renewal Due" } },
  { arrayFilters: [{ "cert.expiryYear": { $lt: 2027 } }] }
));
printjson(companyDb.employees.find(
  {},
  { _id: 0, name: 1, certifications: 1 }
).sort({ name: 1 }).toArray());

// Task 3: Bulk Write Operations
print("Task 3: Bulk updates and Emma insertion");
printjson(companyDb.employees.bulkWrite([
  {
    updateOne: {
      filter: { _id: 1 },
      update: { $inc: { experience: 1 } }
    }
  },
  {
    updateOne: {
      filter: { _id: 2 },
      update: { $set: { active: false } }
    }
  },
  {
    insertOne: {
      document: {
        _id: 4,
        name: "Emma",
        departmentId: 20,
        skills: ["Excel"],
        experience: 2,
        active: true,
        certifications: [
          { name: "Excel", status: "Active", expiryYear: 2026 }
        ]
      }
    }
  }
]));
printjson({
  johnExperience: companyDb.employees.findOne({ _id: 1 }).experience,
  aliceActive: companyDb.employees.findOne({ _id: 2 }).active,
  employeeCount: companyDb.employees.countDocuments()
});

// Task 4: Advanced Aggregation
companyDb.departments.insertMany([
  { _id: 10, name: "Engineering" },
  { _id: 20, name: "HR" }
]);

// Task 4.1: Join employees to departments and return only the requested fields.
print("Task 4.1: Employees joined with department names");
printjson(companyDb.employees.aggregate([
  {
    $lookup: {
      from: "departments",
      localField: "departmentId",
      foreignField: "_id",
      as: "department"
    }
  },
  { $unwind: "$department" },
  {
    $project: {
      _id: 0,
      name: 1,
      departmentName: "$department.name"
    }
  },
  { $sort: { name: 1 } }
]).toArray());

// Task 4.2: Count employees per skill; sort by count descending, then skill.
print("Task 4.2: Employee count for each skill");
printjson(companyDb.employees.aggregate([
  { $unwind: "$skills" },
  {
    $group: {
      _id: "$skills",
      employeeCount: { $sum: 1 }
    }
  },
  { $sort: { employeeCount: -1, _id: 1 } }
]).toArray());

// Task 4.3: Return active names and their count in one aggregation result.
print("Task 4.3: Active employee names and count");
printjson(companyDb.employees.aggregate([
  { $match: { active: true } },
  {
    $facet: {
      activeEmployees: [
        { $sort: { name: 1 } },
        { $project: { _id: 0, name: 1 } }
      ],
      activeEmployeeCount: [
        { $count: "count" }
      ]
    }
  }
]).toArray());

// Task 5: Indexing and Query Performance

// Task 5.1: Create and verify the required compound index.
companyDb.employees.createIndex(
  { departmentId: 1, name: 1 },
  { name: "departmentId_1_name_1" }
);
print("Task 5.1: Compound index");
printjson(companyDb.employees.getIndexes());

// Task 5.2: Print the winning access stage and execution statistics.
const explainResult = companyDb.employees
  .find({ departmentId: 10 })
  .sort({ name: 1 })
  .explain("executionStats");

function containsPlanStage(plan, stageName) {
  if (plan === null || typeof plan !== "object") {
    return false;
  }
  if (plan.stage === stageName) {
    return true;
  }
  return Object.values(plan).some((value) => {
    if (Array.isArray(value)) {
      return value.some((entry) => containsPlanStage(entry, stageName));
    }
    return containsPlanStage(value, stageName);
  });
}

const winningPlan = explainResult.queryPlanner.winningPlan;
const planForInspection = winningPlan.queryPlan || winningPlan;
const winningPlanStage = containsPlanStage(planForInspection, "IXSCAN")
  ? "IXSCAN"
  : "COLLSCAN";

print("Task 5.2: Explain execution statistics");
printjson({
  winningPlanStage,
  nReturned: explainResult.executionStats.nReturned,
  totalDocsExamined: explainResult.executionStats.totalDocsExamined,
  totalKeysExamined: explainResult.executionStats.totalKeysExamined
});

// Task 5.3: Create a session and the required TTL index.
companyDb.sessions.insertOne({
  _id: 1,
  userName: "John",
  expiresAt: new Date(Date.now() + 600000)
});
companyDb.sessions.createIndex(
  { expiresAt: 1 },
  { expireAfterSeconds: 0, name: "expiresAt_1" }
);
print("Task 5.3: TTL index");
printjson(companyDb.sessions.getIndexes());

// Require dotenv to load environment variables from the .env file
require('dotenv').config();

// Require mongoose
const mongoose = require('mongoose');
// Suppress the strictQuery deprecation warning
mongoose.set('strictQuery', false);

// Connect to the MongoDB database using the URI stored in the .env file
// Note: useNewUrlParser and useUnifiedTopology have been removed for modern Mongoose compatibility
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("Database connection successful!"))
.catch(err => console.error("Database connection error:", err));

// Define the Schema using Mongoose basic types and simple validators
const personSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true 
  },
  age: Number,
  favoriteFoods: [String] 
});

// Create the Person Model from the schema
const Person = mongoose.model('Person', personSchema);

/**
 * Task: Create and Save a Record of a Model
 */
const createAndSavePerson = (done) => {
  // Create an instance of the Person model
  const individual = new Person({
    name: "Lorem Ipsum",
    age: 28,
    favoriteFoods: ["Hamburger", "Pizza", "Pasta"]
  });

  // Save the document instance to the database
  individual.save(function(err, data) {
    if (err) return console.error(err);
    done(null, data);
  });
};

/**
 * Task: Create Many Records with model.create()
 */
const createManyPeople = (arrayOfPeople, done) => {
  // Pass the array of objects to the model.create() method
  Person.create(arrayOfPeople, function(err, data) {
    if (err) return console.error(err);
    done(null, data);
  });
};

/**
 * Task: Use model.find() to Search Your Database
 */
const findPeopleByName = (personName, done) => {
  // Search for all documents where the name matches personName
  Person.find({ name: personName }, function(err, data) {
    if (err) return console.error(err);
    done(null, data);
  });
};

/**
 * Task: Use model.findOne() to Return a Single Matching Document
 */
const findOneByFood = (food, done) => {
  // Search for a single document that has 'food' inside its favoriteFoods array
  Person.findOne({ favoriteFoods: food }, function(err, data) {
    if (err) return console.error(err);
    done(null, data);
  });
};

/**
 * Task: Use model.findById() to Search Your Database By _id
 */
const findPersonById = (personId, done) => {
  // Find a specific document using its unique _id
  Person.findById(personId, function(err, data) {
    if (err) return console.error(err);
    done(null, data);
  });
};

/**
 * Task: Perform Classic Updates by Running Find, Edit, then Save
 */
const findEditThenSave = (personId, done) => {
  const foodToAdd = "Pizza";

  // Step 1: Find the person by ID
  Person.findById(personId, function(err, person) {
    if (err) return console.error(err);
    
    // Safety check: If no person matches the ID, stop here and handle it
    if (!person) {
      console.log(`No person found with the ID: ${personId}`);
      return done(null, null); // Exit gracefully without crashing
    }

    // Step 2: Modify the array field by adding "Pizza" to the list of favoriteFoods
    person.favoriteFoods.push(foodToAdd);

    // Step 3: Save the updated document back to the database
    person.save(function(saveErr, updatedPerson) {
      if (saveErr) return console.error(saveErr);
      done(null, updatedPerson);
    });
  });
};
/**
 * Task: Perform New Updates on a Document Using model.findOneAndUpdate()
 */
const findAndUpdate = (personName, done) => {
  const ageToSet = 20;

  // Find by name, update age, and pass { new: true } to receive the modified document
  Person.findOneAndUpdate(
    { name: personName },
    { age: ageToSet },
    { new: true },
    function(err, updatedDoc) {
      if (err) return console.error(err);
      done(null, updatedDoc);
    }
  );
};

/**
 * Task: Delete One Document Using model.findByIdAndRemove
 */
const removeById = (personId, done) => {
  // Find a document by ID and delete it from the database
  Person.findByIdAndRemove(personId, function(err, removedDoc) {
    if (err) return console.error(err);
    done(null, removedDoc);
  });
};

//  * Task: Delete Many Documents with model.remove()

const removeManyPeople = (done) => {
  const nameToRemove = "Lorem Ipsum";

  // Remove all documents matching the name target
  Person.remove({ name: nameToRemove }, function(err, response) {
    if (err) return console.error(err);
    done(null, response);
  });
};

//  * Task: Chain Search Query Helpers to Narrow Search Results

const queryChain = (done) => {
  const foodToSearch = "burritos";

  Person.find({ favoriteFoods: foodToSearch }) // Find people who like burritos
    .sort({ name: 1 })                         // Sort them by name ascending (A-Z)
    .limit(3)                                  // Limit the results to three documents
    .select({ age: 0 })                        // Hide their age (0 means exclude, 1 means include)
    .exec(function(err, data) {                // Execute the chained query with a callback
      if (err) return console.error(err);
      done(null, data);
    });
};

// EXPORTS for unit testing
exports.PersonModel = Person;
exports.createAndSavePerson = createAndSavePerson;
exports.createManyPeople = createManyPeople;
exports.findPeopleByName = findPeopleByName;
exports.findOneByFood = findOneByFood;
exports.findPersonById = findPersonById;
exports.findEditThenSave = findEditThenSave;
exports.findAndUpdate = findAndUpdate;
exports.removeById = removeById;
exports.removeManyPeople = removeManyPeople;
exports.queryChain = queryChain;

// Let's test creating and saving a person
// createAndSavePerson(function(err, savedPerson) {
//   if (err) {
//     console.error("❌ Testing failed with error:", err);
//   } else {
//     console.log("✅ Success! Person saved to database:");
//     console.log(savedPerson);
//   }
// });

// Lets test creating many people
// createManyPeople([
//   { name: "Alice", age: 30, favoriteFoods: ["Salad", "Steak"] },
//   { name: "Bob", age: 25, favoriteFoods: ["Pizza", "Ice Cream"] },
//   { name: "Charlie", age: 35, favoriteFoods: ["Hamburger", "Pasta"] }
// ], function(err, savedPeople) {
//   if (err) {
//     console.error("❌ Testing failed with error:", err);
//   } else {
//     console.log("✅ Success! People saved to database:");
//     console.log(savedPeople);
//   }
// });

// Let's test finding people by name
// findPeopleByName("Alice", function(err, foundPeople) {
//   if (err) {
//     console.error("❌ Testing failed with error:", err);
//   } else {
//     console.log("✅ Success! People found with name 'Alice':");
//     console.log(foundPeople);
//   }
// });

// Let's test finding one person by food
// findOneByFood("Hamburger", function(err, foundPerson) {
//   if (err) { 
//     console.error("❌ Testing failed with error:", err);
//   } else {
//     console.log("✅ Success! Person found who likes 'Hamburger':");
//     console.log(foundPerson);
//   }
// });

// Let's test finding a person by ID (replace 'somePersonId' with an actual ID from your database)
// findPersonById('somePersonId', function(err, foundPerson) {
//   if (err) { 
//     console.error("❌ Testing failed with error:", err);
//   } else {
//     console.log("✅ Success! Person found by ID:");
//     console.log(foundPerson);
//   }
// });

// find and edit then save (replace 'somePersonId' with an actual ID from your database)
// TEST: Create a person first, grab their real ID, then update it!
// createAndSavePerson(function(err, savedPerson) {
//   if (err) return console.error(err);
  
//   console.log("1. Created a test person with ID:", savedPerson._id);
  
//   // Now pass that real ID into your update function
//   findEditThenSave(savedPerson._id, function(updateErr, updatedData) {
//     if (updateErr) return console.error(updateErr);
    
//     console.log("2. Successfully updated person's food!");
//     console.log(updatedData);
//   });
// });

// find and update (replace 'Alice' with an actual name from your database)
// findAndUpdate("Alice", function(err, updatedPerson) {
//   if (err) {
//     console.error("❌ Testing failed with error:", err);
//   } else {
//     console.log("✅ Success! Person's age updated:");
//     console.log(updatedPerson);
//   }
// });

// remove by ID (replace 'somePersonId' with an actual ID from your database)
// removeById('6a1d99240ae74cde416c126a', function(err, removedPerson) {
//   if (err) {
//     console.error("❌ Testing failed with error:", err);
//   } else {
//     console.log("✅ Success! Person removed by ID:");
//     console.log(removedPerson);
//   }
// });

// remove many people named "Lorem Ipsum"
// removeManyPeople(function(err, response) {
//   if (err) {
//     console.error("❌ Testing failed with error:", err);
//   } else {
//     console.log("✅ Success! People named 'Lorem Ipsum' removed:");
//     console.log(response);
//   }
// });

// 1. Create a mock list of people to seed into your local DB
// const dummyPeople = [
//   { name: "Mary", age: 25, favoriteFoods: ["burritos", "Tacos"] },
//   { name: "Zack", age: 30, favoriteFoods: ["burritos", "Steak"] },
//   { name: "Anna", age: 22, favoriteFoods: ["burritos", "Pasta"] },
//   { name: "Ben", age: 28, favoriteFoods: ["Pizza"] } // Won't show up (wrong food)
// ];

// console.log("Seeding database with test records...");

// // 2. Use createManyPeople to insert them
// createManyPeople(dummyPeople, function(err, createdPeople) {
//   if (err) return console.error("Error seeding data:", err);
  
//   console.log(`Successfully seeded ${createdPeople.length} people! Running query chain...`);
  
//   // 3. Now run your query chain to find the burrito lovers!
//   queryChain(function(chainErr, filteredPeople) {
//     if (chainErr) return console.error("❌ Chain testing failed:", chainErr);
    
//     console.log("✅ Success! People found with query chain:");
//     console.log(filteredPeople);
//   });
// });
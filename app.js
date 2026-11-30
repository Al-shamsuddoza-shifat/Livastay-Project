if (process.env.NODE_ENV != "production") {
  require("dotenv").config()
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/expressError.js");
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js")
const userRouter = require("./routes/user.js");
const Listing = require("./models/listing.js");

const dbUrl = process.env.ATLASDB_URL;
//main function call for connect mongoose.
main()
  .then(() => {
    console.log("connceted to DB"); //using then catch for error handeling.
  })
  .catch((err) => {
    console.log(err);
  });
//connect with mongoose function
async function main() {
  await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));  //use for data encoded like {id}= eq.params;
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const store = MongoStore.create({
  mongoUrl: dbUrl,
  touchAfter : 24 * 3600
})

store.on("error", (err) => {
  console.log("ERROR IN MONGO SESSION STORE",err)
})
const sessionOption = {
  store,
  secret :   process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000, 
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true
  }
}


app.use(session(sessionOption));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
})


app.use("/", userRouter);
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);





app.all('*', (req, res,next) => {
  next(new ExpressError(404,"Page not found"));
});

//error handaling middleware
app.use((err, req, res, next) => {
  let { message = "some error occord", statusCode = 500 } = err;
  res.status(statusCode).render("error.ejs",{err});
})



//define pote
app.listen(8080, () => {
  console.log("server is listening on pot 8080");
});


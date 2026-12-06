const express = require('express');
const path = require("path");
const uuid = require("uuid");
const { faker } = require("@faker-js/faker")
const mysql = require("mysql2");
const dotenv = require('dotenv');
const method_override=require("method-override");

dotenv.config();

const port = 3000;
const app = express();

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"/views"));

app.use(method_override("_method"))

app.use(express.urlencoded({ extended: true }));
app.use(express.json()); 



let getrandomuser = () => {
    return [
        faker.string.uuid(),
        faker.internet.username(),
        faker.internet.email(),
        faker.internet.password()

    ]
}

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'database_for_project',
    password: process.env.mysql_password
})

// let q="insert into user(id,username,email,password) values ?";
// let data=[]
// for(let i=0;i<100;i++){
//     p=getrandomuser();
//     data.push(p);
// }
//  try{
//     connection.query(q,[data],(err,result)=>{
//         if(err) throw err;
//         console.log(result);
//     })
//  }catch(err){
//     console.log("some error has happened in the database.");
//     console.log(err);
//  }
// connection.end();
app.get("/", (req, res)=> {
    let q = "select count(*) from user";
    try {
        connection.query(q,(err, result) => {
            if (err) throw err;
            let data=result[0]["count(*)"];
            res.render("home.ejs",{data});
        })
    } catch (err) {
        res.send("some error has happened in the database.please try again later.");
        console.log(err);
    }
});

app.get("/users",(req,res)=>{
    let data=[];
    let q=`select id,username,email from user`;
    try{
        connection.query(q,(err,result)=>{
            if(err) throw err;
            data=result;

            res.render("check.ejs",{data});
        })
    }
    catch(err){
        console.log("Some error occurred during data accessing,",err);
    }
});

app.get("/insert",(req,res)=>{
    res.render("insert.ejs");
});

app.post("/add",(req,res)=>{
    let{username,email,password}=req.body;
    let id=faker.string.uuid();
    let q=`insert into user values(?,?,?,?)`;
    try{
        connection.query(q,[id,username,email,password],(err,result)=>{
            if(err) throw err;
            res.redirect("/");
        })
    }catch(err){
        console.log("There is some error in inserting the data:",err);
    }
})

app.get("/user/:id/edit",(req,res)=>{
    let{id}=req.params;
    let q=`select * from user where id="${id}"`;
    try{
        connection.query(q,(err,result)=>{
            if(err) throw err;
            console.log(result);
            let data=result[0];
            res.render("edit.ejs",{data});
        })
    }
    catch(err){
        console.log("There is some error in fetching the data to edit.");
    }
})

app.patch("/user/:id",(req,res)=>{
    let {id}=req.params;
    let {username,password}=req.body;
    let q=`select * from user where id="${id}"`;
    try{
        connection.query(q,(err,result)=>{
            if(err) throw err;
            let data=result[0];
            if(password!=data.password){
                res.send("Wrong password!");
            }else{
                let q2=`update user set username="${username}" where id="${id}"`;
                try{
                    connection.query(q2,(err,result)=>{
                        if(err) throw err;
                        res.redirect("/users");
                    })
                }
                catch(err){
                    console.log(`There is some error in editing the user @${username}`);
                    console.log(err);
                }
            }
        })
    }
    catch(err){
        console.log("There is some error in password verification.");
    }
})

app.get("/user/:id/delete",(req,res)=>{
    let{id}=req.params;
    let q=`select * from user where id="${id}"`;
    try{
        connection.query(q,(err,result)=>{
            if(err) throw err;
            console.log(result);
            let data=result[0];
            res.render("delete.ejs",{data});
        })
    }
    catch(err){
        console.log("There is some error in fetching the data to edit.");
    }
})

app.delete("/user/:id",(req,res)=>{
    let {id}=req.params;
    let {password}=req.body;
    let q=`select * from user where id="${id}"`;
    try{
        connection.query(q,(err,result)=>{
            if(err) throw err;
            let data=result[0];
            if(password!=data.password){
                res.send("Wrong password!");
            }else{
                let q2=`delete from user where id="${id}"`;
                try{
                    connection.query(q2,(err,result)=>{
                        if(err) throw err;
                        res.redirect("/users");
                    })
                }
                catch(err){
                    console.log(`There is some error in deleting the user @${username}`);
                    console.log(err);
                }
            }
        })
    }
    catch(err){
        console.log("There is some error in password verification.");
    }
})

app.listen(port,()=>{
    console.log(`app is running in the http://localhost:${port}`);
})
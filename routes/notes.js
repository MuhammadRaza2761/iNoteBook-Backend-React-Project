const express = require('express');
const router = express.Router();
const fetchuser = require('../middleware/fetchuser.js');
const Note = require('../models/Note.js');
const { body, validationResult } = require('express-validator');


 //Route 1 : Get All the Notes   using Get "/api/notes/fetchallnotes" -  login required

  router.get ('/fetchallnotes',fetchuser, 
    
    async (req , res) => {

        try{
            const notes = await Note.find({user : req.user.id});
             res.json(notes);
        }
        catch(error){
             console.error("User with this email is already exist:", error);
              return res.status(500).json({ error: "Internal server error" });
        }

            
});

//Route 2 : Add a new Notes   using Post "/api/notes/addnote" -  login required

      router.post ('/addnotes',fetchuser,
             [
            body('title', 'Enter a valid title !').isLength({ min: 3 }),
            body('description', 'Description must be at least 5 digits').isLength({ min: 5 }),
           ], async (req , res) => {

        try{
             const{title,description,tag} = req.body ;

            const errors = validationResult(req);
                 if (!errors.isEmpty()) {
                console.error("Validation Error:", errors.array()); // shows in terminal
                     return res.status(400).json({ errors: errors.array() });
                          }
             const note = new Note({
                title,description,tag, user : req.user.id
             }) ;
             const saveNote = await note.save();            
            res.json(saveNote );

        }
    
        catch(error){
             console.error("User with this email is already exist:", error);
              return res.status(500).json({ error: "Internal server error" });
        }

    });

  
 //Route 3 : Update an existing  Note   using PUT "/api/notes/updatenote" -  login required
            
         router.put ('/updatenote/:id',fetchuser, 
          async (req , res) => {
                   const{title,description,tag} = req.body;

                  try {
                    
                  
          //Create a newNote Object
                   const newNote = {};
                   if(title){newNote.title = title};         
                   if(description){newNote.description = description};         
                   if(tag){newNote.tag = tag};
                   
          // Find the Note to be update it
             let note = await Note.findById(req.params.id);
             if(!note){return res.status(404).send("Not found")}
             
             if(note.user.toString() !== req.user.id){
                return req.status(401).send("Not allowed");
             }

             note = await Note.findByIdAndUpdate(req.params.id,{$set : newNote}, {new:true});
             res.json({note});

             }
              catch (error) {
                         console.error("User with this email is already exist:", error);
                         return res.status(500).json({ error: "Internal server error" });
                  } 

    });   

//Route 4 : Delete an existing  Note   using DELETE "/api/notes/deletenote" -  login required
            
         router.delete ('/deletenote/:id',fetchuser, 
    
         async (req , res) => {

                   //const {title,description,tag} = req.body;
              try {
                
                 
          // Find the Note to be update it
             let note = await Note.findById(req.params.id);
             if(!note){return res.status(404).send("Not found")};

          // Allow the owns user to delete this Note   
             if(note.user.toString() !== req.user.id){
                return res.status(401).send("Not allowed");
             }

             note = await Note.findByIdAndDelete(req.params.id);
             res.json({"Success" : "The Note has been Deleted" , note:note});

         }
              catch (error) {
                           console.error("User with this email is already exist:", error);
                           return res.status(500).json({ error: "Internal server error" });
              }

    });         

module.exports = router
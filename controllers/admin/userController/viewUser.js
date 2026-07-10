import User from "../../../models/User.js"
export const viewUsers= async(req,res) =>{
    try{
          const users=  await User.find({}).select('-password')
          res.status(200).json({
            message:"users are listed below",
            count: users.length,
            Users:users


          })

       }
    catch(error){
        console.error("Error in fetching the user - viewUser.js:15")
        res.status(500).json({
            message:"Error in fetching the users"
        })
    }   
}
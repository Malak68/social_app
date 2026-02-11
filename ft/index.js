const client = io("http://localhost:3000",{
    auth:{
        authorization:"Token"
    }
});



client.on("connect", () => {
    console.log("server established connection successfully ");
});
client.on("")



client.on("product", (data, callback) => {
    console.log(data);
    callback("hi from fi i received ur message ");
});
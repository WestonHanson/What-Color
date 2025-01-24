const AWS = require('aws-sdk');

//Configures AWS DynamoDB
AWS>config.update({
    region: 'us-west-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID, //Get from my AWS IAM User
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY, //ALso get from my AWS IAM User
});

const dynamoDB = new AWS.DynamoDB.DocumentClient();

module.exports = dynamoDB;
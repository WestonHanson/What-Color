const dynanmoDB = require('../config/database');
const dynamoDB = require('./database');
const TABLE_NAME = 'Users';

class User {
    //Create new user
    static async createUser({ name, email, password }) {
        const params = {
            TableName: TABLE_NAME,
            Item: {
                email, //Primary key
                name,
                password, //Already hased before saving
                settings: {}, //Empty by default
            },
        };

        try {
            await dynamoDB.put(params).promise();
            return { success: true };
        } catch (error) {
            console.error('Error creating user:', error);
            throw new Error('Could not create user');
        }
    }

    //Get user by email
    static async getUserByEmail(email) {
        const params = {
            TableName: TABLE_NAME,
            Key: { email },
        };

        try {
            const result = await dynamoDB.get(params).promise();
            return result.Item || null;
        } catch (error) {
            console.error("Error fetching user:", error);
            throw new Error('Could not fetch user');
        }
    }

    //Update user settings if needed
    static async updateUserSettings(email, settigns) {
        const params = {
            TableName: TABLE_NAME,
            Key: { email },
            UpdateExpression: 'set settings = :settings',
            ExpressionAttributeValues: {
                ':setttings': settings,
            },
            ReturnValues: 'UPDATED_NEW',
        };

        try {
            const result = await dynamoDB.update(params).promise();
            return result.Attributes;
        } catch (error) {
            console.error('Error updating user settings:', error);
            throw new Error('Could not update settings');
        }
    }
}

module.exports = User;
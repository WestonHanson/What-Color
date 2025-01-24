const dynamoDB = require('./config/databse');

const TABLE_NAME = 'Users';

//Adding users to table
async function addUser() {
    const params = {
        TableName: TABLE_NAME,
        Item: {
            email: 'testuser@example.com',
            name: 'Test User',
            password: 'hasedpassword123',
            settings: { theme: 'dark-mode' },
        },
    };

    try {
        await dynamoDB.put(params).promise();
        console.log('User added successfully!');
    } catch (error) {
        console.error('Error adding user:', error);
    }
}

async function getUser(email) {
    const params = {
        TableName: TABLE_NAME,
        Key: { email },
    };

    try {
        const result = await dynamoDB.get(params).promise();
        if (result.Item) {
            console.log('User retrieved:', result.Item);
        } else {
            console.log('No user found with email:', email);
        }
    } catch (error) {
        console.error('Error retrieving user:', error);
    }
}

//Running test functions
async function test() {
    console.log('Adding a user...');
    await addUser();

    console.log('\nRetrieving the user...');
    await getUser('testuser@example.com');
}

test();
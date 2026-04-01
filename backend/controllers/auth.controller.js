const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!(email && password)) {
            return res.status(400).send("All input is required");
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).send("Invalid Credentials");
        }

        if (user.status === 'Disabled') {
            return res.status(403).send("Your account has been disabled. Please contact Admin.");
        }

        if (user && (await bcrypt.compare(password, user.password))) {
            const token = jwt.sign(
                { user_id: user._id, email: user.email, role: user.role },
                process.env.TOKEN_KEY,
                { expiresIn: "24h" }
            );

            return res.status(200).json({
                message: "Login successful",
                token: token,
                user: {
                    id: user._id,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    email: user.email,
                    role: user.role,
                    is_supervisor: user.is_supervisor
                }
            });
        }

        return res.status(400).send("Invalid Credentials");

    } catch (err) {
        console.log(err);
        return res.status(500).send("Server Error");
    }
};
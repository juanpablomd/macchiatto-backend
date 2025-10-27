import express from 'express';
import { OAuth2Client } from 'google-auth-library';
import { sign } from '../utils/middleware.js';
import User from '/db/schemas/user.schema.js';

const router = express.Router();
const CLIENT_ID = "523598240139-c1q8eond8fgfavv75d2vvmhj764dl16h.apps.googleusercontent.com";
const client = new OAuth2Client(CLIENT_ID);

router.post('/google', async (req, res) => {
    const { tokenId } = req.body;

    try {
        const ticket = await client.verifyIdToken({ idToken: tokenId, audience: CLIENT_ID });
        const payload = ticket.getPayload();

        let user = await User.findOne({ email: payload.email });
        if (!user) {
            user = await User.create({
                firstName: payload.given_name,
                lastName: payload.family_name,
                email: payload.email,
                password: null,
                google: true
            });
        }

        const jwtToken = await sign({ id: user._id, email: user.email, name: user.firstName + ' ' + user.lastName });
        res.json({ success: true, token: jwtToken, decode: { name: user.firstName + ' ' + user.lastName, email: user.email } });

    } catch (error) {
        console.error(error);
        res.status(400).json({ success: false, message: 'Google login failed' });
    }
});

export default router;

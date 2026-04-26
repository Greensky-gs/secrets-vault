import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './styles/index.scss';

import Home from './pages/Home';
import Login from './pages/Login';
import { Connexion } from './core/types';
import User from './pages/User';

const App = () => {
	const [connexion, setConnexion] = useState({
		username: null,
		user_id: null,
		api_url_base: "http://127.47.47.1:3003",
		expires_at: null,
		connected: ((data: Connexion) => data.expires_at != null && data.expires_at.getTime() > new Date().getTime()),
		vault_phrase: null
	} as Connexion);

    return (
        <BrowserRouter>
            <Routes>
				<Route path="/" element={<Home connexion={connexion} setConnexion={setConnexion} />}></Route>
				<Route path="/login" element={<Login connexion={connexion} setConnexion={setConnexion} />}></Route>
				<Route path="/user" element={<User connexion={connexion} setConnexion={setConnexion} />}></Route>
            </Routes>
        </BrowserRouter>
    );
};

export default App;

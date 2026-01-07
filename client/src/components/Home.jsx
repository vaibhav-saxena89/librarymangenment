import React, { useEffect } from 'react'
import '../css/Home.css'
import axios from 'axios'

const Home = ({ setRole }) => {
  useEffect(() => {
    // ✅ Add withCredentials to send cookies
    axios.get('http://localhost:3001/auth/verify', { withCredentials: true })
      .then(res => {
        if (res.data.login) {
          setRole(res.data.role)
        } else {
          setRole('')
        }
      })
      .catch(err => {
        console.log('Error verifying login:', err)
        setRole('') // clear role if verification fails
      })
  }, [setRole])

  return (
    <div className='hero'>
      <div className="hero-content">
        <h1 className='hero-text'>Book Shop</h1>
        <p className='hero-description'>
          Browse the collection of our best top interesting books.
          You will definitely find what you are looking for.
        </p>
      </div>
      <div className="hero-image"></div>
    </div>
  )
}

export default Home

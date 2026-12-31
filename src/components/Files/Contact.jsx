import React, { useState } from 'react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { BsTwitterX } from 'react-icons/bs';

const initialFormData = {
  user_name: '',
  user_email: '',
  message: '',
};

const Contact = () => {
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setSuccess(false);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setSuccess(false);
    setError('');

    try {
      const response = await fetch('https://getform.io/f/cfa37ff6-ad1b-4704-bc7b-03ddb734a155', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Message submission failed. Please try again, or email me directly.');
      }

      setSuccess(true);
      setFormData(initialFormData);
    } catch (submissionError) {
      setError(
        submissionError.message || 'Something went wrong. Please try again, or email me directly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="chapter reach" id="contact">
      <div>
        <h2 className="display">
          Let’s <em>talk.</em>
        </h2>
        <a href="mailto:ogunrinde_olayemi@yahoo.com">ogunrinde_olayemi@yahoo.com</a>
        <div className="networks">
          <a href="https://www.linkedin.com/in/yemiogunrinde/" aria-label="LinkedIn">
            <FaLinkedin />
          </a>
          <a href="https://github.com/BisiOlaYemi" aria-label="GitHub">
            <FaGithub />
          </a>
          <a href="https://x.com/yemioogunrinde" aria-label="X">
            <BsTwitterX />
          </a>
        </div>
      </div>
      <div className="printer">
        <div className="receipt">
          <b>YEMI OGUNRINDE / CONTACT</b>
          {success && <p role="status">Thanks for reaching out. Your message has been sent.</p>}
          {error && <p role="alert">{error}</p>}

          <form onSubmit={handleSubmit}>
            <div>
              <div>
                <label htmlFor="user_name">Your name</label>
                <input
                  type="text"
                  id="user_name"
                  name="user_name"
                  placeholder="Jane Smith"
                  value={formData.user_name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>
              <div>
                <label htmlFor="user_email">Email address</label>
                <input
                  type="email"
                  id="user_email"
                  name="user_email"
                  placeholder="jane@company.com"
                  value={formData.user_email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="message">Your message</label>
              <textarea
                id="message"
                name="message"
                rows={6}
                placeholder="A little context about your project or idea..."
                value={formData.message}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <p>I usually reply within a couple of working days.</p>
              <button type="submit" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send message'}
                {!submitting && <span aria-hidden="true">↗</span>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;

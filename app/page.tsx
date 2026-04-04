"use client"

import { createClient } from '@supabase/supabase-js'
import { useState, useEffect } from 'react'
import { GoogleGenerativeAI } from '@google/generative-ai';

const supabaseUrl = 'https://dpgktescxyoxevtymmii.supabase.co'
const supabaseKey = "sb_publishable_JQLx3OI2EZxDDOZaH5QWTw_1EC16tcu";
const supabase = createClient(supabaseUrl, supabaseKey)

const GEMINI_API_KEY = "AIzaSyCyZc4Cck16ahk3dak5M0yNs7E2_NlnKms";

const ai = new GoogleGenerativeAI(GEMINI_API_KEY);

interface Message {
  id: number;
  message: string;
  response: string;
}

export default function Home() {

  const [data, setData] = useState<Message[]>([]);

  const fetchData = async () => {
    const { data: messages, error } = await supabase
      .from('messages')
      .select('*')
    if (error) {
      console.error('Error fetching data:', error);
    } else {
      setData(messages || []);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, []);

  const ask = async () => {
    const userMessage = prompt("What message do you want to leave behind?");
    if (!userMessage) return;

    let aiText = '';
    try {
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent('You are a cat. Write a short response to the following message, less than 50 words: ' + userMessage);
      const aiResponse = await result.response;
      aiText = aiResponse.text();
    } catch (error) {
      console.error('Error generating AI response:', error);
      aiText = 'Sorry, I could not generate a response at this time.';
    }

    const { error } = await supabase
      .from('messages')
      .insert([
        { message: userMessage, response: aiText },
      ])
      .select()
    if (error) {
      console.error('Error inserting data:', error);
    } else {
      fetchData();
    }
  }

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">

      <button className='bg-black text-white p-2 mb-3' onClick={ask}>
        Add new
      </button>

      <table className="">
        <thead>
          <tr>
            <th className="p-2 text-left">ID</th>
            <th className="p-2 text-left">Message</th>
            <th className="p-2 text-left">Response</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={index}>
              <td className="p-2">{item.id}</td>
              <td className="p-2">{item.message}</td>
              <td className="p-2">{item.response}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

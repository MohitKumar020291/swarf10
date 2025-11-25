import React, {useState} from "react";

const API_EP = window.env.API_EP;

export default function Query() {
    const [query, setQuery] = useState("");
    const handleQuery = async (event) => {
        event.preventDefault();
        const query_api_ep = API_EP + "/query";
        const collection_name = await window.elecAPI.get_memory("collection_name");
        const response = await fetch(query_api_ep, {
            method: "POST",
            headers: {"content-type": "application/json"},
            body: JSON.stringify({
                "query": query,
                "collection_name": collection_name
            }),
            credentials: "include"
        });
        if (!response.ok) {
            console.log(response.status);
        } else {
            const response_json = response.json();
            console.log(response_json.get("code"));
        }
    };
    return (
        <div>
            <form onSubmit={handleQuery}>
                <input
                    type="text"
                    placeholder="Ask anything to AI about your code!"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
                <button type="submit">Enter</button>
            </form>
        </div>
    )
}
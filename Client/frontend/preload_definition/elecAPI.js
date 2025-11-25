let appMemory  = {};

export async function save_collection_name(event, collection_name) {
    console.log("save_collection_name collection_name", collection_name);
    appMemory ["collection_name"] = collection_name;
    return { success: true };
}

export async function get_memory(event, name) {
    console.log("get_memory collection_name", name);
    return appMemory[name];
}
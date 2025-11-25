import os


def list_all_files_and_dirs(path: str):
    """
    Lists all files and directories, including nested ones,
    starting from a given path.

    Args:
        start_path (str): The path to the directory to start traversing.

    Returns:
        tuple: A tuple containing two lists:
               - all_files (list): A list of full paths to all files found.
               - all_dirs (list): A list of full paths to all directories found.
    """
    all_files = []
    all_dirs = []

    for root, dirs, files in os.walk(path):
        # Add current directory to all_dirs
        all_dirs.append(root)

        # Add files in the current directory to all_files
        for file in files:
            all_files.append(os.path.join(root, file))

        # Add subdirectories to all_dirs (they will also be visited by os.walk)
        for dir_name in dirs:
            all_dirs.append(os.path.join(root, dir_name))

    return all_files, all_dirs
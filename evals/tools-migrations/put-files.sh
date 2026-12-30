#!/bin/bash
# Puts the material of this case into the empty folder in which the agent starts, as a Git repository.
set -eu
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
bash "$here/material.sh"

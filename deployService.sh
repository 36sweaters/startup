while getopts k:h:s: flag
do
    case "${flag}" in
        k) key=${OPTARG};;
        h) hostname=${OPTARG};;
        s) service=${OPTARG};;
    esac
done

if [[ -z "$key" || -z "$hostname" || -z "$service" ]]; then
    printf "\nMissing required parameter.\n"
    printf "  syntax: deployService.sh -k <pem key file> -h <hostname> -s <service>\n\n"
    exit 1
fi

printf "\n----> Deploying React bundle $service to $hostname with $key\n"

# Step 1
printf "\n----> Build the distribution package\n"
rm -rf build
mkdir build
npm install # make sure vite is installed so that we can bundle
npm run build # build the React front end
cp -rf dist build/public # move the React front end to the target distribution
cp service/*.js build # move the back end service to the target distribution
cp service/*.json build
if [ -f service/.env ]; then
    cp service/.env build/.env
fi

# Step 2
printf "\n----> Clearing out previous distribution on the target\n"
ssh -i "$key" ubuntu@$hostname << ENDSSH
mkdir -p /home/ubuntu/.config/${service}
chmod 700 /home/ubuntu/.config/${service}
if [ -f services/${service}/.env ]; then
    cp services/${service}/.env /home/ubuntu/.config/${service}/.env
    chmod 600 /home/ubuntu/.config/${service}/.env
fi
rm -rf services/${service}
mkdir -p services/${service}
ENDSSH

# Step 3
printf "\n----> Copy the distribution package to the target\n"
scp -r -i "$key" build/* ubuntu@$hostname:services/$service
if [ -f build/.env ]; then
    scp -i "$key" build/.env ubuntu@$hostname:services/$service/.env
fi

# Step 4
printf "\n----> Deploy the service on the target\n"
ssh -i "$key" ubuntu@$hostname << ENDSSH
bash -i
cd services/${service}
if [ -f /home/ubuntu/.config/${service}/.env ]; then
    cp /home/ubuntu/.config/${service}/.env .env
    chmod 600 .env
fi
npm install
pm2 restart ${service} --update-env
ENDSSH

# Step 5
printf "\n----> Removing local copy of the distribution package\n"
rm -rf build
rm -rf dist
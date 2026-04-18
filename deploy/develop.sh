node generateSchema.js

if [ $? -ne 0 ]; then
  echo "Schema merge failed. Aborting deployment."
  exit 1
fi

sam build && sam deploy --capabilities CAPABILITY_IAM CAPABILITY_NAMED_IAM CAPABILITY_AUTO_EXPAND --profile briggomediatech --config-env develop  --parameter-overrides 'ParameterKey=Environment,ParameterValue=develop' 'ParameterKey=LogLevel,ParameterValue=INFO' 'ParameterKey=StackName,ParameterValue=studio-develop'
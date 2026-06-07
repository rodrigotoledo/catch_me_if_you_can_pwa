// Configure your import map in config/importmap.rb. Read more: https://github.com/rails/importmap-rails
import "@hotwired/turbo-rails"
import cable from "cable"
import { start } from "@anycable/turbo-stream"

start(cable, { delayedUnsubscribe: true })

import "controllers"
